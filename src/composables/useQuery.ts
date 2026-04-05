/**
 * useQuery composable
 *
 * Generic data fetching composable with caching and refetch support.
 */

import { ref, watch, onUnmounted, type Ref, computed } from 'vue';
import { useDuctape } from './useDuctape';
import type { Ductape } from '@ductape/client';

// ============================================
// TYPES
// ============================================

export interface QueryOptions<T> {
  /** Whether to fetch immediately */
  immediate?: boolean;
  /** Whether the query is enabled */
  enabled?: boolean | Ref<boolean>;
  /** Refetch interval in ms */
  refetchInterval?: number;
  /** Callback on success */
  onSuccess?: (data: T) => void;
  /** Callback on error */
  onError?: (error: Error) => void;
}

export interface QueryReturn<T> {
  /** Query result data */
  data: Ref<T | null>;
  /** Whether query is loading */
  isLoading: Ref<boolean>;
  /** Whether query has been fetched at least once */
  isFetched: Ref<boolean>;
  /** Query error */
  error: Ref<Error | null>;
  /** Refetch the query */
  refetch: () => Promise<void>;
}

// ============================================
// COMPOSABLE
// ============================================

/**
 * Generic data fetching composable
 *
 * @example
 * ```vue
 * <script setup>
 * import { useQuery } from '@ductape/vue';
 *
 * const { data, isLoading, error, refetch } = useQuery(
 *   'users',
 *   (client) => client.databases.query({ table: 'users' })
 * );
 * </script>
 *
 * <template>
 *   <div v-if="isLoading">Loading...</div>
 *   <div v-else-if="error">Error: {{ error.message }}</div>
 *   <ul v-else>
 *     <li v-for="user in data?.rows" :key="user.id">{{ user.name }}</li>
 *   </ul>
 * </template>
 * ```
 */
export function useQuery<T>(
  _key: string | string[],
  queryFn: (client: Ductape) => Promise<T>,
  options: QueryOptions<T> = {}
): QueryReturn<T> {
  const {
    immediate = true,
    enabled = true,
    refetchInterval,
    onSuccess,
    onError,
  } = options;

  const { client, isReady } = useDuctape();

  // State
  const data = ref<T | null>(null) as Ref<T | null>;
  const isLoading = ref(false);
  const isFetched = ref(false);
  const error = ref<Error | null>(null);

  // Refetch interval handle
  let intervalHandle: ReturnType<typeof setInterval> | null = null;

  // Computed enabled state
  const isEnabled = computed(() => {
    if (typeof enabled === 'boolean') return enabled;
    return enabled.value;
  });

  // Fetch function
  const refetch = async () => {
    if (!isReady || !isEnabled.value) return;

    isLoading.value = true;
    error.value = null;

    try {
      const result = await queryFn(client);
      data.value = result;
      isFetched.value = true;
      onSuccess?.(result);
    } catch (err) {
      const queryError = err instanceof Error ? err : new Error(String(err));
      error.value = queryError;
      onError?.(queryError);
    } finally {
      isLoading.value = false;
    }
  };

  // Watch enabled state
  watch(
    isEnabled,
    (newEnabled) => {
      if (newEnabled && !isFetched.value) {
        refetch();
      }
    },
    { immediate: immediate && isEnabled.value }
  );

  // Setup refetch interval
  if (refetchInterval && refetchInterval > 0) {
    intervalHandle = setInterval(() => {
      if (isEnabled.value) {
        refetch();
      }
    }, refetchInterval);
  }

  // Cleanup
  onUnmounted(() => {
    if (intervalHandle) {
      clearInterval(intervalHandle);
    }
  });

  return {
    data,
    isLoading,
    isFetched,
    error,
    refetch,
  };
}
