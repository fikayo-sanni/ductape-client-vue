/**
 * Session composables
 */

import { ref, onUnmounted, type Ref } from 'vue';
import { useDuctape } from './useDuctape';
import { useMutation, type MutationOptions, type MutationReturn } from './useMutation';
import type { ISessionResult, IVerifyResult, IListSessionsResult } from '@ductape/client';

// ============================================
// TYPES
// ============================================

export interface SessionStartInput {
  /** Session tag */
  tag: string;
  /** Session data/claims */
  data?: Record<string, unknown>;
  /** User identifier */
  identifier?: string;
  /** Session expiration in seconds */
  expiresIn?: number;
  /** Product tag (optional, uses default) */
  product?: string;
  /** Environment (optional, uses default) */
  env?: string;
}

export interface SessionVerifyInput {
  /** Session tag */
  tag: string;
  /** Session token to verify */
  token: string;
  /** Product tag (optional, uses default) */
  product?: string;
  /** Environment (optional, uses default) */
  env?: string;
}

export interface SessionRefreshInput {
  /** Session tag */
  tag: string;
  /** Refresh token */
  refreshToken: string;
  /** Product tag (optional, uses default) */
  product?: string;
  /** Environment (optional, uses default) */
  env?: string;
}

export interface SessionRevokeInput {
  /** Session tag */
  tag: string;
  /** Session ID to revoke */
  sessionId: string;
  /** Product tag (optional, uses default) */
  product?: string;
  /** Environment (optional, uses default) */
  env?: string;
}

export interface SessionRevokeAllInput {
  /** Session tag */
  tag: string;
  /** User identifier */
  identifier: string;
  /** Exclude current session */
  excludeCurrentSession?: string;
  /** Product tag (optional, uses default) */
  product?: string;
  /** Environment (optional, uses default) */
  env?: string;
}

export interface SessionListInput {
  /** Session tag */
  tag: string;
  /** User identifier */
  identifier?: string;
  /** Maximum results */
  limit?: number;
  /** Product tag (optional, uses default) */
  product?: string;
  /** Environment (optional, uses default) */
  env?: string;
}

export interface AutoRefreshConfig {
  /** Session tag */
  tag: string;
  /** Refresh token */
  refreshToken: string;
  /** Refresh when this many seconds remain */
  refreshBefore?: number;
  /** Callback when token is refreshed */
  onRefresh?: (result: ISessionResult) => void;
  /** Callback when refresh fails */
  onError?: (error: Error) => void;
  /** Product tag (optional) */
  product?: string;
  /** Environment (optional) */
  env?: string;
}

export interface AutoRefreshReturn {
  isActive: Ref<boolean>;
  currentToken: Ref<string | null>;
  start: () => void;
  stop: () => void;
}

// ============================================
// COMPOSABLES
// ============================================

/**
 * Session start composable
 */
export function useSessionStart(
  options: MutationOptions<ISessionResult, SessionStartInput> = {}
): MutationReturn<ISessionResult, SessionStartInput> {
  return useMutation(
    (client, input) => client.sessions.start(input),
    options
  );
}

/**
 * Session verify composable
 */
export function useSessionVerify(
  options: MutationOptions<IVerifyResult, SessionVerifyInput> = {}
): MutationReturn<IVerifyResult, SessionVerifyInput> {
  return useMutation(
    (client, input) => client.sessions.verify(input),
    options
  );
}

/**
 * Session refresh composable
 */
export function useSessionRefresh(
  options: MutationOptions<ISessionResult, SessionRefreshInput> = {}
): MutationReturn<ISessionResult, SessionRefreshInput> {
  return useMutation(
    (client, input) => client.sessions.refresh(input),
    options
  );
}

/**
 * Session revoke composable
 */
export function useSessionRevoke(
  options: MutationOptions<void, SessionRevokeInput> = {}
): MutationReturn<void, SessionRevokeInput> {
  return useMutation(
    (client, input) => client.sessions.revoke(input),
    options
  );
}

/**
 * Session revoke all composable
 */
export function useSessionRevokeAll(
  options: MutationOptions<{ revokedCount: number }, SessionRevokeAllInput> = {}
): MutationReturn<{ revokedCount: number }, SessionRevokeAllInput> {
  return useMutation(
    (client, input) => client.sessions.revokeAll(input),
    options
  );
}

/**
 * Session list composable
 */
export function useSessionList(
  options: MutationOptions<IListSessionsResult, SessionListInput> = {}
): MutationReturn<IListSessionsResult, SessionListInput> {
  return useMutation(
    (client, input) => client.sessions.listActive(input),
    options
  );
}

/**
 * Session auto-refresh composable
 *
 * Uses the client's built-in auto-refresh functionality.
 *
 * @example
 * ```vue
 * <script setup>
 * import { useSessionAutoRefresh } from '@ductape/vue';
 *
 * const { isActive, currentToken, start, stop } = useSessionAutoRefresh({
 *   tag: 'user-session',
 *   refreshToken: refreshToken,
 *   refreshBefore: 60, // 60 seconds before expiry
 *   onRefresh: (result) => localStorage.setItem('token', result.token),
 *   onError: (error) => console.error('Refresh failed:', error)
 * });
 *
 * // Start auto-refresh
 * start();
 * </script>
 * ```
 */
export function useSessionAutoRefresh(config: AutoRefreshConfig): AutoRefreshReturn {
  const { client, isReady } = useDuctape();

  const isActive = ref(false);
  const currentToken = ref<string | null>(null);

  const start = () => {
    if (!isReady || isActive.value) return;

    isActive.value = true;

    // Use the client's built-in auto-refresh
    client.sessions.enableAutoRefresh({
      tag: config.tag,
      refreshToken: config.refreshToken,
      refreshBefore: config.refreshBefore,
      onRefresh: (result) => {
        currentToken.value = result.token ?? null;
        config.onRefresh?.(result);
      },
      onError: config.onError,
    });
  };

  const stop = () => {
    if (!isReady) return;

    client.sessions.stopAutoRefresh();
    isActive.value = false;
  };

  onUnmounted(() => {
    stop();
  });

  return {
    isActive,
    currentToken,
    start,
    stop,
  };
}
