/**
 * Ductape Vue Plugin
 *
 * Provides the Ductape client to all components via Vue's provide/inject system.
 */

import { ref, type App, type InjectionKey } from 'vue';
import {
  Ductape,
  type IDuctapeClientConfig,
  type ConnectionState,
} from '@ductape/client';

// ============================================
// TYPES
// ============================================

export interface DuctapePluginOptions extends IDuctapeClientConfig {
  /** Auto-connect on plugin install */
  autoConnect?: boolean;
}

export interface DuctapeInstance {
  /** The Ductape client instance */
  client: Ductape;
  /** Whether the client is ready (created) */
  isReady: boolean;
  /** WebSocket connection state */
  connectionState: ConnectionState;
  /** Whether WebSocket is connected */
  isConnected: boolean;
  /** Connection error if any */
  error: Error | null;
  /** Connect to real-time service */
  connect: () => Promise<void>;
  /** Disconnect from real-time service */
  disconnect: () => void;
}

// ============================================
// INJECTION KEY
// ============================================

export const DUCTAPE_INJECTION_KEY: InjectionKey<DuctapeInstance> = Symbol('ductape');

// ============================================
// PLUGIN
// ============================================

/**
 * Create the Ductape Vue plugin
 *
 * @example
 * ```ts
 * import { createApp } from 'vue';
 * import { createDuctape } from '@ductape/vue';
 *
 * const app = createApp(App);
 *
 * app.use(createDuctape({
 *   accessKey: 'your-access-key',
 *   product: 'my-product',
 *   env: 'prd',
 *   autoConnect: true
 * }));
 *
 * app.mount('#app');
 * ```
 */
export function createDuctape(options: DuctapePluginOptions) {
  const { autoConnect = false, ...config } = options;

  return {
    install(app: App) {
      // Create the client
      const client = new Ductape(config);

      // Reactive state
      const connectionState = ref<ConnectionState>('disconnected');
      const isConnected = ref(false);
      const error = ref<Error | null>(null);

      // Listen for connection state changes
      const unsubscribe = client.onConnectionChange((event) => {
        connectionState.value = event.state;
        isConnected.value = event.state === 'connected';
        error.value = event.error || null;
      });

      // Connect function
      const connect = async () => {
        try {
          error.value = null;
          await client.connect();
        } catch (err) {
          error.value = err instanceof Error ? err : new Error(String(err));
          throw err;
        }
      };

      // Disconnect function
      const disconnect = () => {
        client.disconnect();
      };

      // Create the instance
      const instance: DuctapeInstance = {
        client,
        isReady: true,
        get connectionState() {
          return connectionState.value;
        },
        get isConnected() {
          return isConnected.value;
        },
        get error() {
          return error.value;
        },
        connect,
        disconnect,
      };

      // Provide the instance
      app.provide(DUCTAPE_INJECTION_KEY, instance);

      // Also make it available on the app config for options API
      app.config.globalProperties.$ductape = instance;

      // Auto-connect if requested
      if (autoConnect) {
        connect().catch((err) => {
          console.error('Ductape auto-connect failed:', err);
        });
      }

      // Cleanup on app unmount
      app.unmount = ((originalUnmount) => {
        return function (this: App) {
          unsubscribe();
          disconnect();
          return originalUnmount.call(this);
        };
      })(app.unmount);
    },
  };
}

// ============================================
// EXPORTS
// ============================================

export type { IDuctapeClientConfig, ConnectionState };
