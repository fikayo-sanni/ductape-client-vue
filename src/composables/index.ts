/**
 * Ductape Vue Composables
 *
 * All composables for interacting with Ductape services.
 */

// Core composables
export { useDuctape } from './useDuctape';
export { useQuery, type QueryOptions, type QueryReturn } from './useQuery';
export { useMutation, type MutationOptions, type MutationReturn } from './useMutation';
export { useSubscription, type SubscriptionOptions, type SubscriptionReturn } from './useSubscription';

// Database composables
export {
  useDatabase,
  useDatabaseQuery,
  useDatabaseInsert,
  useDatabaseUpdate,
  useDatabaseDelete,
  useDatabaseSubscription,
  type DatabaseConnectionState,
  type UseDatabaseReturn,
  type InsertInput,
  type UpdateInput,
  type DeleteInput,
  type DatabaseSubscriptionOptions,
} from './useDatabase';

// Workflow composables
export {
  useWorkflowExecute,
  useWorkflowStatus,
  useWorkflowSubscription,
  useWorkflowSignal,
  useWorkflowCancel,
  type WorkflowExecuteInput,
  type WorkflowStatus,
  type WorkflowStatusInput,
  type WorkflowSubscriptionOptions,
  type WorkflowStatusEvent,
  type WorkflowSignalInput,
  type WorkflowCancelInput,
} from './useWorkflows';

// Agent composables
export {
  useAgentRun,
  useAgentStatus,
  useAgentSignal,
  useAgentStream,
  type AgentRunInput,
  type AgentStatusInput,
  type AgentSignalInput,
  type AgentStreamOptions,
  type AgentStreamReturn,
} from './useAgents';

// Storage composables
export {
  useUpload,
  useDownload,
  useStorageDelete,
  useListFiles,
  useSignedUrl,
  type UploadInput,
  type UploadProgress,
  type UploadOptions,
  type UploadReturn,
  type DownloadInput,
  type StorageDeleteInput,
  type ListFilesInput,
  type SignedUrlInput,
} from './useStorage';

// Cache composables
export {
  useCacheGet,
  useCacheSet,
  useCacheDelete,
  useCacheExists,
  useCacheGetMany,
  useCacheSetMany,
  useCacheDeleteMany,
  type CacheGetInput,
  type CacheGetResult,
  type CacheSetInput,
  type CacheDeleteInput,
  type CacheExistsInput,
  type CacheGetManyInput,
  type CacheSetManyInput,
  type CacheDeleteManyInput,
} from './useCache';

// Actions composables
export {
  useActions,
  useActionRun,
  type OAuthConfig,
  type CredentialsConfig,
  type ActionRunInput,
  type ActionResult,
  type UseActionsReturn,
} from './useActions';

// Session composables
export {
  useSessionStart,
  useSessionVerify,
  useSessionRefresh,
  useSessionRevoke,
  useSessionRevokeAll,
  useSessionList,
  useSessionAutoRefresh,
  type SessionStartInput,
  type SessionVerifyInput,
  type SessionRefreshInput,
  type SessionRevokeInput,
  type SessionRevokeAllInput,
  type SessionListInput,
  type AutoRefreshConfig,
  type AutoRefreshReturn,
} from './useSessions';

// Graph composables
export {
  useGraph,
  useCreateNode,
  useUpdateNode,
  useDeleteNode,
  useQueryNodes,
  useCreateRelationship,
  useDeleteRelationship,
  useQueryRelationships,
  useTraverse,
  useShortestPath,
  useGraphSubscription,
  type GraphConnectionState,
  type UseGraphReturn,
  type CreateNodeInput,
  type CreateNodeResult,
  type UpdateNodeInput,
  type DeleteNodeInput,
  type QueryNodesInput,
  type CreateRelationshipInput,
  type DeleteRelationshipInput,
  type QueryRelationshipsInput,
  type TraverseInput,
  type ShortestPathInput,
  type GraphSubscriptionOptions,
  type GraphChangeEvent,
} from './useGraphs';

// Vector composables
export {
  useVector,
  useVectorQuery,
  useVectorSearch,
  useVectorUpsert,
  useVectorDelete,
  useVectorFetch,
  useVectorStats,
  useVectorNamespaces,
  type VectorConnectionState,
  type UseVectorReturn,
  type VectorQueryInput,
  type VectorSearchInput,
  type VectorUpsertInput,
  type VectorDeleteInput,
  type VectorFetchInput,
  type VectorFetchResult,
  type VectorStatsResult,
} from './useVectors';

// Broker composables
export {
  useBroker,
  useBrokerPublish,
  useBrokerSubscription,
  type BrokerConnectionState,
  type UseBrokerReturn,
  type BrokerPublishInput,
  type BrokerSubscribeOptions,
  type BrokerMessage,
} from './useBrokers';

// Warehouse composables
export {
  useWarehouseQuery,
  useWarehouseSelect,
  useWarehouseInsert,
  useWarehouseUpdate,
  useWarehouseDelete,
  useWarehouseUpsert,
  useWarehouseTransaction,
  type WarehouseQueryInput,
  type WarehouseSelectInput,
  type WarehouseInsertInput,
  type WarehouseUpdateInput,
  type WarehouseDeleteInput,
  type WarehouseUpsertInput,
  type WarehouseTransactionInput,
  type WarehouseResult,
} from './useWarehouse';

// Resilience composables
export {
  useQuotaRun,
  useQuotaCheck,
  useQuotaStatus,
  useQuotaSubscription,
  useFallbackRun,
  useHealthStatus,
  useHealthSubscription,
  type QuotaRunInput,
  type QuotaRunResult,
  type QuotaCheckInput,
  type QuotaCheckResult,
  type QuotaStatusInput,
  type QuotaSubscribeOptions,
  type QuotaChangeEvent,
  type FallbackRunInput,
  type FallbackRunResult,
  type HealthStatusInput,
  type HealthCheckResult,
  type HealthSubscribeOptions,
  type HealthChangeEvent,
} from './useResilience';

// Notification composables
export {
  usePushNotification,
  useEmailNotification,
  useSmsNotification,
  useCallbackNotification,
  useMultiChannelNotification,
  type PushNotificationInput,
  type EmailNotificationInput,
  type SmsNotificationInput,
  type CallbackNotificationInput,
  type MultiChannelNotificationInput,
} from './useNotifications';
