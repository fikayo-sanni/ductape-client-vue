/**
 * Resilience (quotas, health) composables
 */

import { useMutation, type MutationOptions, type MutationReturn } from './useMutation';
import { useQuery, type QueryOptions, type QueryReturn } from './useQuery';
import { useSubscription, type SubscriptionOptions, type SubscriptionReturn } from './useSubscription';
import type {
  IQuotaRunResult,
  IQuotaCheckResult,
  IQuotaChangeEvent,
  IFallbackRunResult,
  IHealthStatusResult,
  IHealthChangeEvent,
} from '@ductape/client';

// ============================================
// TYPES
// ============================================

export interface QuotaRunInput {
  /** Quota tag */
  tag: string;
  /** Input data for the quota operation */
  input: Record<string, unknown>;
  /** Product tag (optional, uses default) */
  product?: string;
  /** Environment (optional, uses default) */
  env?: string;
}

export interface QuotaCheckInput {
  /** Quota tag */
  tag: string;
  /** Identifier (user ID, API key, etc.) */
  identifier: string;
  /** Amount to check/consume (default: 1) */
  amount?: number;
  /** Product tag (optional, uses default) */
  product?: string;
  /** Environment (optional, uses default) */
  env?: string;
}

export interface QuotaStatusInput {
  /** Quota tag */
  tag: string;
  /** Identifier (user ID, API key, etc.) */
  identifier: string;
  /** Product tag (optional, uses default) */
  product?: string;
  /** Environment (optional, uses default) */
  env?: string;
}

export interface QuotaSubscribeOptions {
  /** Quota tag */
  tag: string;
  /** Identifier to watch */
  identifier: string;
  /** Product tag (optional, uses default) */
  product?: string;
  /** Environment (optional, uses default) */
  env?: string;
}

export interface FallbackRunInput {
  /** Fallback tag */
  tag: string;
  /** Input data for the fallback operation */
  input: Record<string, unknown>;
  /** Product tag (optional, uses default) */
  product?: string;
  /** Environment (optional, uses default) */
  env?: string;
}

export interface HealthStatusInput {
  /** Healthcheck tag */
  tag: string;
  /** Product tag (optional, uses default) */
  product?: string;
  /** Environment (optional, uses default) */
  env?: string;
}

export interface HealthSubscribeOptions {
  /** Healthcheck tag */
  tag: string;
  /** Product tag (optional, uses default) */
  product?: string;
  /** Environment (optional, uses default) */
  env?: string;
}

// Re-export result types for convenience
export type {
  IQuotaRunResult as QuotaRunResult,
  IQuotaCheckResult as QuotaCheckResult,
  IQuotaChangeEvent as QuotaChangeEvent,
  IFallbackRunResult as FallbackRunResult,
  IHealthStatusResult as HealthCheckResult,
  IHealthChangeEvent as HealthChangeEvent,
};

// ============================================
// QUOTA COMPOSABLES
// ============================================

/**
 * Quota run composable (execute with weighted provider distribution)
 *
 * @example
 * ```vue
 * <script setup>
 * import { useQuotaRun } from '@ductape/vue';
 *
 * const { mutate: processPayment, data: result, isLoading } = useQuotaRun({
 *   onSuccess: (result) => {
 *     console.log(`Processed by ${result.provider} in ${result.latency}ms`);
 *   }
 * });
 *
 * const handlePayment = () => {
 *   processPayment({
 *     tag: 'payment-quota',
 *     input: { amount: 1000, currency: 'usd', customer: 'cus_123' }
 *   });
 * };
 * </script>
 *
 * <template>
 *   <button @click="handlePayment" :disabled="isLoading">
 *     Process Payment
 *   </button>
 * </template>
 * ```
 */
export function useQuotaRun<T = unknown>(
  options: MutationOptions<IQuotaRunResult<T>, QuotaRunInput> = {}
): MutationReturn<IQuotaRunResult<T>, QuotaRunInput> {
  return useMutation(
    (client, input) => client.resilience.quotas.run<T>(input),
    options
  );
}

/**
 * Quota check composable (check and optionally consume quota)
 *
 * @example
 * ```vue
 * <script setup>
 * import { useQuotaCheck } from '@ductape/vue';
 *
 * const { mutate: checkQuota, data: quotaResult, isLoading } = useQuotaCheck({
 *   onSuccess: (result) => {
 *     if (!result.allowed) {
 *       console.log('Rate limited, remaining:', result.remaining);
 *     }
 *   }
 * });
 *
 * // Check and consume 1 unit of quota
 * checkQuota({ tag: 'api-calls', identifier: 'user-123', amount: 1 });
 * </script>
 * ```
 */
export function useQuotaCheck(
  options: MutationOptions<IQuotaCheckResult, QuotaCheckInput> = {}
): MutationReturn<IQuotaCheckResult, QuotaCheckInput> {
  return useMutation(
    (client, input) => client.resilience.quotas.check(input),
    options
  );
}

/**
 * Quota status query composable (check quota without consuming)
 *
 * @example
 * ```vue
 * <script setup>
 * import { useQuotaStatus } from '@ductape/vue';
 *
 * const { data: quota, isLoading, refetch } = useQuotaStatus(
 *   { tag: 'api-calls', identifier: 'user-123' },
 *   { refetchInterval: 30000 } // Refresh every 30 seconds
 * );
 * </script>
 *
 * <template>
 *   <div v-if="quota">
 *     <p>Used: {{ quota.used }} / {{ quota.limit }}</p>
 *     <p>Remaining: {{ quota.remaining }}</p>
 *   </div>
 * </template>
 * ```
 */
export function useQuotaStatus(
  statusOptions: QuotaStatusInput,
  queryOptions: QueryOptions<IQuotaCheckResult> = {}
): QueryReturn<IQuotaCheckResult> {
  return useQuery(
    ['quota-status', statusOptions.tag, statusOptions.identifier],
    (client) => client.resilience.quotas.status(statusOptions),
    queryOptions
  );
}

/**
 * Quota subscription composable
 *
 * @example
 * ```vue
 * <script setup>
 * import { useQuotaSubscription } from '@ductape/vue';
 *
 * const { data: quotaChanges, isSubscribed, error } = useQuotaSubscription(
 *   { tag: 'api-calls', identifier: 'user-123' },
 *   { onData: (events) => console.log('Quota changed:', events) }
 * );
 * </script>
 * ```
 */
export function useQuotaSubscription(
  subscribeOptions: QuotaSubscribeOptions,
  hookOptions: SubscriptionOptions<IQuotaChangeEvent> = {}
): SubscriptionReturn<IQuotaChangeEvent> {
  return useSubscription<IQuotaChangeEvent, QuotaSubscribeOptions>(
    (client, opts, callback) => client.resilience.quotas.subscribe(opts, callback),
    subscribeOptions,
    hookOptions
  );
}

// ============================================
// FALLBACK COMPOSABLES
// ============================================

/**
 * Fallback run composable (execute with automatic failover)
 *
 * @example
 * ```vue
 * <script setup>
 * import { useFallbackRun } from '@ductape/vue';
 *
 * const { mutate: sendEmail, data: result, isLoading } = useFallbackRun({
 *   onSuccess: (result) => {
 *     console.log(`Email sent via ${result.provider} after trying ${result.providersTried} providers`);
 *   }
 * });
 *
 * const handleSendEmail = () => {
 *   sendEmail({
 *     tag: 'email-fallback',
 *     input: { to: 'user@example.com', subject: 'Hello', body: 'World' }
 *   });
 * };
 * </script>
 *
 * <template>
 *   <button @click="handleSendEmail" :disabled="isLoading">
 *     Send Email
 *   </button>
 * </template>
 * ```
 */
export function useFallbackRun<T = unknown>(
  options: MutationOptions<IFallbackRunResult<T>, FallbackRunInput> = {}
): MutationReturn<IFallbackRunResult<T>, FallbackRunInput> {
  return useMutation(
    (client, input) => client.resilience.fallbacks.run<T>(input),
    options
  );
}

// ============================================
// HEALTH COMPOSABLES
// ============================================

/**
 * Health status query composable
 *
 * @example
 * ```vue
 * <script setup>
 * import { useHealthStatus } from '@ductape/vue';
 *
 * const { data: health, isLoading, refetch } = useHealthStatus(
 *   { tag: 'my-service' },
 *   { refetchInterval: 60000 }
 * );
 * </script>
 *
 * <template>
 *   <div v-if="health">
 *     <span :class="health.status">{{ health.status }}</span>
 *     <ul>
 *       <li v-for="probe in health.probes" :key="probe.name">
 *         {{ probe.name }}: {{ probe.status }}
 *       </li>
 *     </ul>
 *   </div>
 * </template>
 * ```
 */
export function useHealthStatus(
  healthOptions: HealthStatusInput,
  queryOptions: QueryOptions<IHealthStatusResult> = {}
): QueryReturn<IHealthStatusResult> {
  return useQuery(
    ['health-status', healthOptions.tag],
    (client) => client.resilience.health.status(healthOptions),
    queryOptions
  );
}

/**
 * Health subscription composable
 *
 * @example
 * ```vue
 * <script setup>
 * import { useHealthSubscription } from '@ductape/vue';
 *
 * const { data: healthChanges, isSubscribed, error } = useHealthSubscription(
 *   { tag: 'my-service' },
 *   { onData: (events) => console.log('Health changed:', events) }
 * );
 * </script>
 * ```
 */
export function useHealthSubscription(
  subscribeOptions: HealthSubscribeOptions,
  hookOptions: SubscriptionOptions<IHealthChangeEvent> = {}
): SubscriptionReturn<IHealthChangeEvent> {
  return useSubscription<IHealthChangeEvent, HealthSubscribeOptions>(
    (client, opts, callback) => client.resilience.health.subscribe(opts, callback),
    subscribeOptions,
    hookOptions
  );
}
