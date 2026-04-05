/**
 * Actions composables
 */

import { ref, type Ref } from 'vue';
import { useDuctape } from './useDuctape';
import { useMutation, type MutationOptions, type MutationReturn } from './useMutation';
import type { IOAuthTokens, IOAuthRefreshResult, CredentialsBuilder, IActionResult } from '@ductape/client';

// ============================================
// TYPES
// ============================================

export interface OAuthConfig {
  /** Product tag (required) */
  product: string;
  /** App tag (required) */
  app: string;
  /** Environment (required) */
  env: string;
  /** OAuth tokens */
  tokens: IOAuthTokens;
  /** Token expiration in seconds */
  expiresIn?: number;
  /** Token expiration timestamp (ms) */
  expiresAt?: number;
  /** Function to build credentials from tokens */
  credentials: CredentialsBuilder;
  /** Callback to refresh tokens when expired */
  onExpiry: (tokens: IOAuthTokens) => Promise<IOAuthRefreshResult>;
  /** Buffer before expiration to trigger refresh (ms) */
  refreshBuffer?: number;
}

export interface CredentialsConfig {
  /** Product tag (required) */
  product: string;
  /** App tag (required) */
  app: string;
  /** Environment (required) */
  env: string;
  /** Credentials to share */
  credentials: Record<string, unknown>;
}

export interface ActionRunInput {
  /** App tag */
  app: string;
  /** Action tag */
  action: string;
  /** Input data (flat format with prefixes like 'body:', 'query:', 'headers:') */
  input?: Record<string, unknown>;
  /** Product tag (optional, uses default) */
  product?: string;
  /** Environment (optional, uses default) */
  env?: string;
}

export interface ActionResult {
  /** Response data */
  data: unknown;
  /** HTTP status code (if applicable) */
  statusCode?: number;
  /** Response headers (if applicable) */
  headers?: Record<string, string>;
  /** Execution metadata */
  meta?: {
    duration: number;
    cached: boolean;
  };
}

export interface UseActionsReturn {
  isConfigured: Ref<boolean>;
  configureOAuth: (config: OAuthConfig) => Promise<void>;
  shareCredentials: (config: CredentialsConfig) => void;
  removeCredentials: (product: string, app: string, env: string) => void;
  removeOAuth: (product: string, app: string, env: string) => void;
  clearAll: () => void;
}

// ============================================
// COMPOSABLES
// ============================================

/**
 * Actions credential management composable
 *
 * @example
 * ```vue
 * <script setup>
 * import { useActions, useActionRun } from '@ductape/vue';
 *
 * const { configureOAuth, shareCredentials, isConfigured } = useActions();
 * const { mutate: runAction, data } = useActionRun();
 *
 * // Configure OAuth
 * await configureOAuth({
 *   product: 'my-product',
 *   app: 'salesforce',
 *   env: 'prd',
 *   tokens: { accessToken: '...', refreshToken: '...' },
 *   expiresIn: 3600,
 *   credentials: (tokens) => ({ 'headers:Authorization': `Bearer ${tokens.accessToken}` }),
 *   onExpiry: async (tokens) => {
 *     // Refresh tokens
 *     return { tokens: newTokens, expiresIn: 3600 };
 *   }
 * });
 *
 * // Or share static credentials
 * shareCredentials({
 *   product: 'my-product',
 *   app: 'stripe',
 *   env: 'prd',
 *   credentials: { 'headers:Authorization': 'Bearer sk_live_xxx' }
 * });
 *
 * // Run action
 * runAction({ app: 'salesforce', action: 'get-contacts' });
 * </script>
 * ```
 */
export function useActions(): UseActionsReturn {
  const { client, isReady } = useDuctape();

  const isConfigured = ref(false);

  const configureOAuth = async (config: OAuthConfig) => {
    if (!isReady) {
      throw new Error('Ductape client not ready');
    }

    await client.actions.oauth(config);
    isConfigured.value = true;
  };

  const shareCredentials = (config: CredentialsConfig) => {
    if (!isReady) {
      throw new Error('Ductape client not ready');
    }

    client.actions.share(config);
    isConfigured.value = true;
  };

  const removeCredentials = (product: string, app: string, env: string) => {
    if (!isReady) return;

    client.actions.removeSharedCredentials(product, app, env);
  };

  const removeOAuth = (product: string, app: string, env: string) => {
    if (!isReady) return;

    client.actions.removeOAuth(product, app, env);
  };

  const clearAll = () => {
    if (!isReady) return;

    client.actions.clearSharedCredentials();
    client.actions.clearOAuth();
    isConfigured.value = false;
  };

  return {
    isConfigured,
    configureOAuth,
    shareCredentials,
    removeCredentials,
    removeOAuth,
    clearAll,
  };
}

/**
 * Action run composable
 */
export function useActionRun(
  options: MutationOptions<IActionResult, ActionRunInput> = {}
): MutationReturn<IActionResult, ActionRunInput> {
  return useMutation(
    (client, input) => client.actions.run(input),
    options
  );
}
