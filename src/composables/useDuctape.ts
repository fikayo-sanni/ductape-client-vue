/**
 * useDuctape composable
 *
 * Provides access to the Ductape client instance.
 */

import { inject } from 'vue';
import { DUCTAPE_INJECTION_KEY, type DuctapeInstance } from '../plugin';

/**
 * Get the Ductape client instance
 *
 * @example
 * ```vue
 * <script setup>
 * import { useDuctape } from '@ductape/vue';
 *
 * const { client, isConnected, connect, disconnect } = useDuctape();
 *
 * // Access services directly
 * const users = await client.databases.query({ table: 'users' });
 * </script>
 * ```
 */
export function useDuctape(): DuctapeInstance {
  const instance = inject(DUCTAPE_INJECTION_KEY);

  if (!instance) {
    throw new Error(
      'Ductape not installed. Make sure to install the plugin with app.use(createDuctape(...))'
    );
  }

  return instance;
}
