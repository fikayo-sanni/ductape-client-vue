/**
 * Database composables
 */

import { ref, type Ref } from 'vue';
import { useDuctape } from './useDuctape';
import { useQuery, type QueryOptions, type QueryReturn } from './useQuery';
import { useMutation, type MutationOptions, type MutationReturn } from './useMutation';
import { useSubscription, type SubscriptionOptions, type SubscriptionReturn } from './useSubscription';
import type {
  IQueryOptions,
  IQueryResult,
  IInsertResult,
  IUpdateResult,
  IDeleteResult,
} from '@ductape/client';

// ============================================
// TYPES
// ============================================

export interface DatabaseConnectionState {
  isConnected: boolean;
  isConnecting: boolean;
  database: string | null;
  error: Error | null;
}

export interface UseDatabaseReturn {
  connectionState: Ref<DatabaseConnectionState>;
  connect: (database: string) => Promise<void>;
  disconnect: () => Promise<void>;
}

export interface InsertInput<T = Record<string, unknown>> {
  table: string;
  data: T | T[];
}

export interface UpdateInput {
  table: string;
  where: Record<string, unknown>;
  data: Record<string, unknown>;
}

export interface DeleteInput {
  table: string;
  where: Record<string, unknown>;
}

export interface DatabaseSubscriptionOptions {
  table: string;
  where?: Record<string, unknown>;
  select?: string[];
}

// ============================================
// COMPOSABLES
// ============================================

/**
 * Database connection management composable
 *
 * @example
 * ```vue
 * <script setup>
 * import { useDatabase } from '@ductape/vue';
 * import { onMounted } from 'vue';
 *
 * const { connectionState, connect, disconnect } = useDatabase();
 *
 * onMounted(() => {
 *   connect('main');
 * });
 * </script>
 *
 * <template>
 *   <div v-if="connectionState.isConnecting">Connecting...</div>
 *   <div v-else-if="connectionState.error">Error: {{ connectionState.error.message }}</div>
 *   <div v-else-if="connectionState.isConnected">Connected to {{ connectionState.database }}</div>
 * </template>
 * ```
 */
export function useDatabase(): UseDatabaseReturn {
  const { client, isReady } = useDuctape();

  const connectionState = ref<DatabaseConnectionState>({
    isConnected: false,
    isConnecting: false,
    database: null,
    error: null,
  });

  const connect = async (database: string) => {
    if (!isReady) {
      throw new Error('Ductape client not ready');
    }

    connectionState.value = {
      ...connectionState.value,
      isConnecting: true,
      error: null,
    };

    try {
      await client.databases.connect({ database });
      connectionState.value = {
        isConnected: true,
        isConnecting: false,
        database,
        error: null,
      };
    } catch (err) {
      connectionState.value = {
        isConnected: false,
        isConnecting: false,
        database: null,
        error: err instanceof Error ? err : new Error(String(err)),
      };
      throw err;
    }
  };

  const disconnect = async () => {
    if (!isReady) return;

    await client.databases.disconnect();
    connectionState.value = {
      isConnected: false,
      isConnecting: false,
      database: null,
      error: null,
    };
  };

  return {
    connectionState,
    connect,
    disconnect,
  };
}

/**
 * Database query composable
 *
 * @example
 * ```vue
 * <script setup>
 * import { useDatabaseQuery } from '@ductape/vue';
 *
 * const { data, isLoading, error, refetch } = useDatabaseQuery(
 *   'users-list',
 *   { table: 'users', where: { active: true }, limit: 10 }
 * );
 * </script>
 * ```
 */
export function useDatabaseQuery<T = Record<string, unknown>>(
  key: string | string[],
  queryOptions: IQueryOptions,
  options: QueryOptions<IQueryResult<T>> = {}
): QueryReturn<IQueryResult<T>> {
  return useQuery(
    key,
    (client) => client.databases.query<T>(queryOptions),
    options
  );
}

/**
 * Database insert composable
 *
 * @example
 * ```vue
 * <script setup>
 * import { useDatabaseInsert } from '@ductape/vue';
 *
 * const { mutate, isLoading } = useDatabaseInsert({
 *   onSuccess: () => console.log('Inserted!')
 * });
 *
 * const createUser = () => {
 *   mutate({ table: 'users', data: { name: 'John' } });
 * };
 * </script>
 * ```
 */
export function useDatabaseInsert<T extends Record<string, unknown> = Record<string, unknown>>(
  options: MutationOptions<IInsertResult<T>, InsertInput<T>> = {}
): MutationReturn<IInsertResult<T>, InsertInput<T>> {
  return useMutation(
    (client, { table, data }) => client.databases.insert<T>({ table, data: data as T | T[] }),
    options
  );
}

/**
 * Database update composable
 */
export function useDatabaseUpdate<T extends Record<string, unknown> = Record<string, unknown>>(
  options: MutationOptions<IUpdateResult<T>, UpdateInput> = {}
): MutationReturn<IUpdateResult<T>, UpdateInput> {
  return useMutation(
    (client, { table, where, data }) => client.databases.update<T>({ table, where, data }),
    options
  );
}

/**
 * Database delete composable
 */
export function useDatabaseDelete(
  options: MutationOptions<IDeleteResult, DeleteInput> = {}
): MutationReturn<IDeleteResult, DeleteInput> {
  return useMutation(
    (client, { table, where }) => client.databases.delete({ table, where }),
    options
  );
}

/**
 * Database subscription composable
 *
 * @example
 * ```vue
 * <script setup>
 * import { useDatabaseSubscription } from '@ductape/vue';
 *
 * const { data, isSubscribed } = useDatabaseSubscription(
 *   { table: 'messages', where: { roomId: '123' } },
 *   { onData: (messages) => console.log('New messages:', messages) }
 * );
 * </script>
 * ```
 */
export function useDatabaseSubscription<T = Record<string, unknown>>(
  subscribeOptions: DatabaseSubscriptionOptions,
  options: SubscriptionOptions<T> = {}
): SubscriptionReturn<T> {
  return useSubscription<T, DatabaseSubscriptionOptions>(
    (client, opts, callback) => client.databases.subscribe<T>(opts, callback),
    subscribeOptions,
    options
  );
}
