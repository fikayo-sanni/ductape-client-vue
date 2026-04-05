/**
 * @ductape/vue
 *
 * Vue 3 composables and plugin for Ductape.
 *
 * @example
 * ```typescript
 * // main.ts
 * import { createApp } from 'vue';
 * import { createDuctape } from '@ductape/vue';
 * import App from './App.vue';
 *
 * const app = createApp(App);
 *
 * const ductape = createDuctape({
 *   apiKey: 'your-api-key',
 *   workspaceId: 'your-workspace-id',
 *   autoConnect: true,
 * });
 *
 * app.use(ductape);
 * app.mount('#app');
 * ```
 *
 * @example
 * ```vue
 * <script setup>
 * import { useDuctape, useDatabaseQuery } from '@ductape/vue';
 *
 * // Access client directly
 * const { client, isReady, isConnected } = useDuctape();
 *
 * // Use typed database queries
 * const { data, isLoading, error } = useDatabaseQuery(
 *   ['users', 'active'],
 *   { table: 'users', where: { active: true } }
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

// Plugin
export {
  createDuctape,
  DUCTAPE_INJECTION_KEY,
  type DuctapePluginOptions,
} from './plugin/DuctapePlugin';

// All composables
export * from './composables';

// Re-export client types for convenience
export type {
  IDuctapeClientConfig,
  ISubscription,
  IQueryOptions,
  IQueryResult,
  IInsertResult,
  IUpdateResult,
  IDeleteResult,
  IWorkflowExecutionResult,
  IAgentExecutionResult,
  IDataSource,
  IWarehouseQuery,
} from '@ductape/client';

// Re-export Ductape class
export { Ductape } from '@ductape/client';
