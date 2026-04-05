/**
 * useMutation composable
 *
 * Generic mutation composable for data modifications.
 */

import { ref, type Ref } from 'vue';
import { useDuctape } from './useDuctape';
import type { Ductape } from '@ductape/client';

// ============================================
// TYPES
// ============================================

export interface MutationOptions<TData, TVariables> {
  /** Callback on success */
  onSuccess?: (data: TData, variables: TVariables) => void;
  /** Callback on error */
  onError?: (error: Error, variables: TVariables) => void;
  /** Callback when mutation settles (success or error) */
  onSettled?: (data: TData | null, error: Error | null, variables: TVariables) => void;
}

export interface MutationReturn<TData, TVariables> {
  /** Mutation result data */
  data: Ref<TData | null>;
  /** Whether mutation is in progress */
  isLoading: Ref<boolean>;
  /** Whether mutation was successful */
  isSuccess: Ref<boolean>;
  /** Whether mutation failed */
  isError: Ref<boolean>;
  /** Mutation error */
  error: Ref<Error | null>;
  /** Execute the mutation */
  mutate: (variables: TVariables) => Promise<TData>;
  /** Execute the mutation (async) */
  mutateAsync: (variables: TVariables) => Promise<TData>;
  /** Reset mutation state */
  reset: () => void;
}

// ============================================
// COMPOSABLE
// ============================================

/**
 * Generic mutation composable
 *
 * @example
 * ```vue
 * <script setup>
 * import { useMutation } from '@ductape/vue';
 *
 * const { mutate, isLoading } = useMutation(
 *   (client, data) => client.databases.insert({ table: 'users', data }),
 *   {
 *     onSuccess: () => console.log('User created!')
 *   }
 * );
 *
 * const createUser = () => {
 *   mutate({ name: 'John', email: 'john@example.com' });
 * };
 * </script>
 *
 * <template>
 *   <button @click="createUser" :disabled="isLoading">
 *     {{ isLoading ? 'Creating...' : 'Create User' }}
 *   </button>
 * </template>
 * ```
 */
export function useMutation<TData, TVariables = void>(
  mutationFn: (client: Ductape, variables: TVariables) => Promise<TData>,
  options: MutationOptions<TData, TVariables> = {}
): MutationReturn<TData, TVariables> {
  const { onSuccess, onError, onSettled } = options;

  const { client, isReady } = useDuctape();

  // State
  const data = ref<TData | null>(null) as Ref<TData | null>;
  const isLoading = ref(false);
  const isSuccess = ref(false);
  const isError = ref(false);
  const error = ref<Error | null>(null);

  // Reset function
  const reset = () => {
    data.value = null;
    isLoading.value = false;
    isSuccess.value = false;
    isError.value = false;
    error.value = null;
  };

  // Mutate function
  const mutateAsync = async (variables: TVariables): Promise<TData> => {
    if (!isReady) {
      throw new Error('Ductape client not ready');
    }

    isLoading.value = true;
    isSuccess.value = false;
    isError.value = false;
    error.value = null;

    try {
      const result = await mutationFn(client, variables);
      data.value = result;
      isSuccess.value = true;
      onSuccess?.(result, variables);
      onSettled?.(result, null, variables);
      return result;
    } catch (err) {
      const mutationError = err instanceof Error ? err : new Error(String(err));
      error.value = mutationError;
      isError.value = true;
      onError?.(mutationError, variables);
      onSettled?.(null, mutationError, variables);
      throw mutationError;
    } finally {
      isLoading.value = false;
    }
  };

  // Non-throwing mutate
  const mutate = async (variables: TVariables): Promise<TData> => {
    try {
      return await mutateAsync(variables);
    } catch {
      // Error is already handled in state
      return data.value as TData;
    }
  };

  return {
    data,
    isLoading,
    isSuccess,
    isError,
    error,
    mutate,
    mutateAsync,
    reset,
  };
}
