/**
 * useSubscription composable
 *
 * Generic real-time subscription composable.
 */

import { ref, watch, onUnmounted, type Ref, computed } from 'vue';
import { useDuctape } from './useDuctape';
import type { Ductape, ISubscription } from '@ductape/client';

// ============================================
// TYPES
// ============================================

export interface SubscriptionOptions<T> {
  /** Whether subscription is enabled */
  enabled?: boolean | Ref<boolean>;
  /** Callback when data is received */
  onData?: (data: T[]) => void;
  /** Callback on error */
  onError?: (error: Error) => void;
}

export interface SubscriptionReturn<T> {
  /** Latest subscription data */
  data: Ref<T[] | null>;
  /** Whether subscription is active */
  isSubscribed: Ref<boolean>;
  /** Subscription error */
  error: Ref<Error | null>;
  /** Unsubscribe manually */
  unsubscribe: () => void;
  /** Resubscribe */
  resubscribe: () => void;
}

// ============================================
// COMPOSABLE
// ============================================

/**
 * Generic subscription composable
 *
 * @example
 * ```vue
 * <script setup>
 * import { useSubscription } from '@ductape/vue';
 *
 * const { data, isSubscribed } = useSubscription(
 *   (client, callback) => client.databases.subscribe(
 *     { table: 'messages' },
 *     callback
 *   ),
 *   { onData: (messages) => console.log('New messages:', messages) }
 * );
 * </script>
 *
 * <template>
 *   <div>
 *     <span>{{ isSubscribed ? 'Live' : 'Disconnected' }}</span>
 *     <ul>
 *       <li v-for="msg in data" :key="msg.id">{{ msg.content }}</li>
 *     </ul>
 *   </div>
 * </template>
 * ```
 */
export function useSubscription<T, TOptions = Record<string, unknown>>(
  subscribeFn: (
    client: Ductape,
    options: TOptions,
    callback: (data: T[]) => void
  ) => ISubscription,
  subscribeOptions: TOptions,
  options: SubscriptionOptions<T> = {}
): SubscriptionReturn<T> {
  const { enabled = true, onData, onError } = options;

  const { client, isReady, isConnected } = useDuctape();

  // State
  const data = ref<T[] | null>(null) as Ref<T[] | null>;
  const isSubscribed = ref(false);
  const error = ref<Error | null>(null);

  // Current subscription
  let subscription: ISubscription | null = null;

  // Computed enabled state
  const isEnabled = computed(() => {
    if (typeof enabled === 'boolean') return enabled;
    return enabled.value;
  });

  // Subscribe function
  const subscribe = () => {
    if (!isReady || !isConnected || !isEnabled.value || subscription) return;

    try {
      subscription = subscribeFn(client, subscribeOptions, (newData) => {
        data.value = newData;
        onData?.(newData);
      });
      isSubscribed.value = true;
      error.value = null;
    } catch (err) {
      const subError = err instanceof Error ? err : new Error(String(err));
      error.value = subError;
      isSubscribed.value = false;
      onError?.(subError);
    }
  };

  // Unsubscribe function
  const unsubscribe = () => {
    if (subscription) {
      subscription.unsubscribe();
      subscription = null;
      isSubscribed.value = false;
    }
  };

  // Resubscribe function
  const resubscribe = () => {
    unsubscribe();
    subscribe();
  };

  // Watch connection state and enabled state
  watch(
    [() => isConnected, isEnabled],
    ([connected, enabledVal]) => {
      if (connected && enabledVal && isReady) {
        subscribe();
      } else {
        unsubscribe();
      }
    },
    { immediate: true }
  );

  // Cleanup on unmount
  onUnmounted(() => {
    unsubscribe();
  });

  return {
    data,
    isSubscribed,
    error,
    unsubscribe,
    resubscribe,
  };
}
