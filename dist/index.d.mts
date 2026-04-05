import { App, InjectionKey, Ref } from 'vue';
import { IDuctapeClientConfig, Ductape, ConnectionState, ISubscription, IQueryOptions, IQueryResult, IInsertResult, IUpdateResult, IDeleteResult, IWorkflowExecutionResult, IAgentExecutionResult, IAgentState, IStorageResult, IDownloadResult, IListFilesResult, ISignedUrlResult, IOAuthTokens, CredentialsBuilder, IOAuthRefreshResult, IActionResult, ISessionResult, IVerifyResult, IListSessionsResult, IUpdateNodeResult, IDeleteNodeResult, IFindNodesResult, ICreateRelationshipResult, IFindRelationshipsResult, ITraverseResult, IShortestPathResult, IQueryVectorsResult, IMetadataFilter, IUpsertVectorsResult, IPublishResult, IWarehouseQuery, IDataSource, IQuotaRunResult, IQuotaCheckResult, IQuotaChangeEvent, IFallbackRunResult, IHealthStatusResult, IHealthChangeEvent, INotificationResult, IPushOptions, IEmailOptions, ISmsOptions, ICallbackOptions, IPushNotificationInput, IEmailNotificationInput, ISmsNotificationInput, ICallbackNotificationInput } from '@ductape/client';
export { Ductape, IFallbackRunResult as FallbackRunResult, IHealthChangeEvent as HealthChangeEvent, IHealthStatusResult as HealthCheckResult, IAgentExecutionResult, IDataSource, IDeleteResult, IDuctapeClientConfig, IInsertResult, IQueryOptions, IQueryResult, ISubscription, IUpdateResult, IWarehouseQuery, IWorkflowExecutionResult, IQuotaChangeEvent as QuotaChangeEvent, IQuotaCheckResult as QuotaCheckResult, IQuotaRunResult as QuotaRunResult } from '@ductape/client';

/**
 * Ductape Vue Plugin
 *
 * Provides the Ductape client to all components via Vue's provide/inject system.
 */

interface DuctapePluginOptions extends IDuctapeClientConfig {
    /** Auto-connect on plugin install */
    autoConnect?: boolean;
}
interface DuctapeInstance {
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
declare const DUCTAPE_INJECTION_KEY: InjectionKey<DuctapeInstance>;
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
declare function createDuctape(options: DuctapePluginOptions): {
    install(app: App): void;
};

/**
 * useDuctape composable
 *
 * Provides access to the Ductape client instance.
 */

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
declare function useDuctape(): DuctapeInstance;

/**
 * useQuery composable
 *
 * Generic data fetching composable with caching and refetch support.
 */

interface QueryOptions<T> {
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
interface QueryReturn<T> {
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
declare function useQuery<T>(_key: string | string[], queryFn: (client: Ductape) => Promise<T>, options?: QueryOptions<T>): QueryReturn<T>;

/**
 * useMutation composable
 *
 * Generic mutation composable for data modifications.
 */

interface MutationOptions<TData, TVariables> {
    /** Callback on success */
    onSuccess?: (data: TData, variables: TVariables) => void;
    /** Callback on error */
    onError?: (error: Error, variables: TVariables) => void;
    /** Callback when mutation settles (success or error) */
    onSettled?: (data: TData | null, error: Error | null, variables: TVariables) => void;
}
interface MutationReturn<TData, TVariables> {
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
declare function useMutation<TData, TVariables = void>(mutationFn: (client: Ductape, variables: TVariables) => Promise<TData>, options?: MutationOptions<TData, TVariables>): MutationReturn<TData, TVariables>;

/**
 * useSubscription composable
 *
 * Generic real-time subscription composable.
 */

interface SubscriptionOptions<T> {
    /** Whether subscription is enabled */
    enabled?: boolean | Ref<boolean>;
    /** Callback when data is received */
    onData?: (data: T[]) => void;
    /** Callback on error */
    onError?: (error: Error) => void;
}
interface SubscriptionReturn<T> {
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
declare function useSubscription<T, TOptions = Record<string, unknown>>(subscribeFn: (client: Ductape, options: TOptions, callback: (data: T[]) => void) => ISubscription, subscribeOptions: TOptions, options?: SubscriptionOptions<T>): SubscriptionReturn<T>;

/**
 * Database composables
 */

interface DatabaseConnectionState {
    isConnected: boolean;
    isConnecting: boolean;
    database: string | null;
    error: Error | null;
}
interface UseDatabaseReturn {
    connectionState: Ref<DatabaseConnectionState>;
    connect: (database: string) => Promise<void>;
    disconnect: () => Promise<void>;
}
interface InsertInput<T = Record<string, unknown>> {
    table: string;
    data: T | T[];
}
interface UpdateInput {
    table: string;
    where: Record<string, unknown>;
    data: Record<string, unknown>;
}
interface DeleteInput {
    table: string;
    where: Record<string, unknown>;
}
interface DatabaseSubscriptionOptions {
    table: string;
    where?: Record<string, unknown>;
    select?: string[];
}
/**
 * Database connection management composable
 *
 * @example
 * ```vue
 * <script setup>
 * import { useDatabase } from '@ductape/vue';
 * import { onMounted } from 'vue';
 *
 * const { connectionState, connect, disconnect } = useDatabase();
 *
 * onMounted(() => {
 *   connect('main');
 * });
 * </script>
 *
 * <template>
 *   <div v-if="connectionState.isConnecting">Connecting...</div>
 *   <div v-else-if="connectionState.error">Error: {{ connectionState.error.message }}</div>
 *   <div v-else-if="connectionState.isConnected">Connected to {{ connectionState.database }}</div>
 * </template>
 * ```
 */
declare function useDatabase(): UseDatabaseReturn;
/**
 * Database query composable
 *
 * @example
 * ```vue
 * <script setup>
 * import { useDatabaseQuery } from '@ductape/vue';
 *
 * const { data, isLoading, error, refetch } = useDatabaseQuery(
 *   'users-list',
 *   { table: 'users', where: { active: true }, limit: 10 }
 * );
 * </script>
 * ```
 */
declare function useDatabaseQuery<T = Record<string, unknown>>(key: string | string[], queryOptions: IQueryOptions, options?: QueryOptions<IQueryResult<T>>): QueryReturn<IQueryResult<T>>;
/**
 * Database insert composable
 *
 * @example
 * ```vue
 * <script setup>
 * import { useDatabaseInsert } from '@ductape/vue';
 *
 * const { mutate, isLoading } = useDatabaseInsert({
 *   onSuccess: () => console.log('Inserted!')
 * });
 *
 * const createUser = () => {
 *   mutate({ table: 'users', data: { name: 'John' } });
 * };
 * </script>
 * ```
 */
declare function useDatabaseInsert<T extends Record<string, unknown> = Record<string, unknown>>(options?: MutationOptions<IInsertResult<T>, InsertInput<T>>): MutationReturn<IInsertResult<T>, InsertInput<T>>;
/**
 * Database update composable
 */
declare function useDatabaseUpdate<T extends Record<string, unknown> = Record<string, unknown>>(options?: MutationOptions<IUpdateResult<T>, UpdateInput>): MutationReturn<IUpdateResult<T>, UpdateInput>;
/**
 * Database delete composable
 */
declare function useDatabaseDelete(options?: MutationOptions<IDeleteResult, DeleteInput>): MutationReturn<IDeleteResult, DeleteInput>;
/**
 * Database subscription composable
 *
 * @example
 * ```vue
 * <script setup>
 * import { useDatabaseSubscription } from '@ductape/vue';
 *
 * const { data, isSubscribed } = useDatabaseSubscription(
 *   { table: 'messages', where: { roomId: '123' } },
 *   { onData: (messages) => console.log('New messages:', messages) }
 * );
 * </script>
 * ```
 */
declare function useDatabaseSubscription<T = Record<string, unknown>>(subscribeOptions: DatabaseSubscriptionOptions, options?: SubscriptionOptions<T>): SubscriptionReturn<T>;

/**
 * Workflow composables
 */

interface WorkflowExecuteInput {
    workflow: string;
    input?: Record<string, unknown>;
    product?: string;
    env?: string;
}
interface WorkflowStatus {
    executionId: string;
    workflow: string;
    status: 'running' | 'completed' | 'failed' | 'cancelled' | 'paused';
    input?: Record<string, unknown>;
    output?: unknown;
    error?: string;
    currentStep?: string;
    startedAt: string;
    completedAt?: string;
}
interface WorkflowStatusInput {
    workflow: string;
    executionId: string;
    product?: string;
    env?: string;
}
interface WorkflowSubscriptionOptions {
    workflow: string;
    executionId: string;
    product?: string;
    env?: string;
}
interface WorkflowStatusEvent {
    executionId: string;
    workflow: string;
    status: 'running' | 'completed' | 'failed' | 'cancelled' | 'paused';
    currentStep?: string;
    output?: unknown;
    error?: string;
}
interface WorkflowSignalInput {
    workflow: string;
    executionId: string;
    signal: string;
    data?: unknown;
    product?: string;
    env?: string;
}
interface WorkflowCancelInput {
    workflow: string;
    executionId: string;
    reason?: string;
    product?: string;
    env?: string;
}
/**
 * Execute workflow composable
 */
declare function useWorkflowExecute(options?: MutationOptions<IWorkflowExecutionResult, WorkflowExecuteInput>): MutationReturn<IWorkflowExecutionResult, WorkflowExecuteInput>;
/**
 * Workflow status composable
 */
declare function useWorkflowStatus(statusOptions: WorkflowStatusInput, options?: QueryOptions<WorkflowStatus>): QueryReturn<WorkflowStatus>;
/**
 * Workflow subscription composable
 */
declare function useWorkflowSubscription(subscribeOptions: WorkflowSubscriptionOptions, options?: SubscriptionOptions<WorkflowStatusEvent>): SubscriptionReturn<WorkflowStatusEvent>;
/**
 * Workflow signal composable
 */
declare function useWorkflowSignal(options?: MutationOptions<void, WorkflowSignalInput>): MutationReturn<void, WorkflowSignalInput>;
/**
 * Workflow cancel composable
 */
declare function useWorkflowCancel(options?: MutationOptions<void, WorkflowCancelInput>): MutationReturn<void, WorkflowCancelInput>;

/**
 * Agent composables
 */

interface AgentRunInput {
    /** Agent tag */
    agent: string;
    input?: Record<string, unknown>;
    sessionId?: string;
    product?: string;
    env?: string;
}
interface AgentStatusInput {
    /** Agent tag */
    agent: string;
    executionId: string;
    product?: string;
    env?: string;
}
interface AgentSignalInput {
    /** Agent tag */
    agent: string;
    executionId: string;
    signal: string;
    data?: unknown;
    product?: string;
    env?: string;
}
interface AgentStreamEvent {
    type: 'token' | 'tool_call' | 'tool_result' | 'complete' | 'error' | 'agent_complete' | 'thinking_start' | 'thinking_delta' | 'thinking_end' | 'message_delta';
    data: unknown;
    result?: IAgentExecutionResult;
}
interface AgentStreamOptions {
    onEvent?: (event: AgentStreamEvent) => void;
    onComplete?: (result: IAgentExecutionResult) => void;
    onError?: (error: Error) => void;
}
interface AgentStreamReturn {
    events: Ref<AgentStreamEvent[]>;
    isStreaming: Ref<boolean>;
    result: Ref<IAgentExecutionResult | null>;
    error: Ref<Error | null>;
    stream: (input: AgentRunInput) => Promise<void>;
    cancel: () => void;
}
/**
 * Agent run composable
 */
declare function useAgentRun(options?: MutationOptions<IAgentExecutionResult, AgentRunInput>): MutationReturn<IAgentExecutionResult, AgentRunInput>;
/**
 * Agent status composable
 */
declare function useAgentStatus(statusOptions: AgentStatusInput, options?: QueryOptions<IAgentState>): QueryReturn<IAgentState>;
/**
 * Agent signal composable
 */
declare function useAgentSignal(options?: MutationOptions<void, AgentSignalInput>): MutationReturn<void, AgentSignalInput>;
/**
 * Agent streaming composable
 *
 * @example
 * ```vue
 * <script setup>
 * import { useAgentStream } from '@ductape/vue';
 *
 * const { events, isStreaming, stream, cancel } = useAgentStream({
 *   onEvent: (event) => console.log('Event:', event),
 *   onComplete: (result) => console.log('Done:', result)
 * });
 *
 * const runAgent = () => {
 *   stream({ agent: 'my-agent', input: { message: 'Hello' } });
 * };
 * </script>
 * ```
 */
declare function useAgentStream(options?: AgentStreamOptions): AgentStreamReturn;

/**
 * Storage composables
 */

interface UploadInput {
    /** Storage tag */
    storage: string;
    /** File name with path */
    fileName: string;
    /** File data */
    data: ArrayBuffer | Blob | File | string;
    /** MIME type */
    mimeType?: string;
    /** Custom metadata */
    metadata?: Record<string, string>;
    /** Make file public */
    public?: boolean;
    /** Product tag */
    product?: string;
    /** Environment */
    env?: string;
}
interface UploadProgress {
    loaded: number;
    total: number;
    percentage: number;
}
interface UploadOptions {
    onProgress?: (progress: UploadProgress) => void;
    onSuccess?: (result: IStorageResult) => void;
    onError?: (error: Error) => void;
}
interface UploadReturn {
    progress: Ref<UploadProgress | null>;
    isUploading: Ref<boolean>;
    result: Ref<IStorageResult | null>;
    error: Ref<Error | null>;
    upload: (input: UploadInput) => Promise<IStorageResult>;
    cancel: () => void;
}
interface DownloadInput {
    /** Storage tag */
    storage: string;
    /** File name with path */
    fileName: string;
    /** Product tag */
    product?: string;
    /** Environment */
    env?: string;
}
interface StorageDeleteInput {
    /** Storage tag */
    storage: string;
    /** File name with path */
    fileName: string;
    /** Product tag */
    product?: string;
    /** Environment */
    env?: string;
}
interface ListFilesInput {
    /** Storage tag */
    storage: string;
    /** Prefix to filter files */
    prefix?: string;
    /** Maximum number of files */
    limit?: number;
    /** Continuation token for pagination */
    cursor?: string;
    /** Product tag */
    product?: string;
    /** Environment */
    env?: string;
}
interface SignedUrlInput {
    /** Storage tag */
    storage: string;
    /** File name with path */
    fileName: string;
    /** URL expiration in seconds */
    expiresIn?: number;
    /** Signed URL action */
    action?: 'read' | 'write';
    /** Product tag */
    product?: string;
    /** Environment */
    env?: string;
}
/**
 * File upload composable with progress tracking
 *
 * @example
 * ```vue
 * <script setup>
 * import { useUpload } from '@ductape/vue';
 *
 * const { progress, isUploading, upload } = useUpload({
 *   onProgress: (p) => console.log(`${p.percentage}% uploaded`)
 * });
 *
 * const handleUpload = (file: File) => {
 *   upload({ storage: 'files', fileName: `uploads/${file.name}`, data: file });
 * };
 * </script>
 * ```
 */
declare function useUpload(options?: UploadOptions): UploadReturn;
/**
 * File download composable
 */
declare function useDownload(options?: MutationOptions<IDownloadResult, DownloadInput>): MutationReturn<IDownloadResult, DownloadInput>;
/**
 * Storage delete composable
 */
declare function useStorageDelete(options?: MutationOptions<void, StorageDeleteInput>): MutationReturn<void, StorageDeleteInput>;
/**
 * List files composable
 */
declare function useListFiles(options?: MutationOptions<IListFilesResult, ListFilesInput>): MutationReturn<IListFilesResult, ListFilesInput>;
/**
 * Signed URL composable
 */
declare function useSignedUrl(options?: MutationOptions<ISignedUrlResult, SignedUrlInput>): MutationReturn<ISignedUrlResult, SignedUrlInput>;

/**
 * Cache composables
 */

interface CacheGetInput {
    key: string;
    cache?: string;
    product?: string;
    env?: string;
}
interface CacheGetResult {
    exists: boolean;
    value?: unknown;
    ttl?: number;
}
interface CacheSetInput {
    key: string;
    value: unknown;
    ttl?: number;
    cache?: string;
    product?: string;
    env?: string;
}
interface CacheDeleteInput {
    key: string;
    cache?: string;
    product?: string;
    env?: string;
}
interface CacheExistsInput {
    key: string;
    cache?: string;
    product?: string;
    env?: string;
}
interface CacheGetManyInput {
    keys: string[];
    cache?: string;
    product?: string;
    env?: string;
}
interface CacheSetManyInput {
    entries: Array<{
        key: string;
        value: unknown;
        ttl?: number;
    }>;
    cache?: string;
    product?: string;
    env?: string;
}
interface CacheDeleteManyInput {
    keys: string[];
    cache?: string;
    product?: string;
    env?: string;
}
/**
 * Cache get composable (query-style)
 */
declare function useCacheGet(cacheKey: string, getOptions: CacheGetInput, options?: QueryOptions<CacheGetResult>): QueryReturn<CacheGetResult>;
/**
 * Cache set composable
 */
declare function useCacheSet(options?: MutationOptions<void, CacheSetInput>): MutationReturn<void, CacheSetInput>;
/**
 * Cache delete composable
 */
declare function useCacheDelete(options?: MutationOptions<boolean, CacheDeleteInput>): MutationReturn<boolean, CacheDeleteInput>;
/**
 * Cache exists composable
 */
declare function useCacheExists(options?: MutationOptions<boolean, CacheExistsInput>): MutationReturn<boolean, CacheExistsInput>;
/**
 * Cache get many composable
 */
declare function useCacheGetMany(options?: MutationOptions<Record<string, unknown | null>, CacheGetManyInput>): MutationReturn<Record<string, unknown | null>, CacheGetManyInput>;
/**
 * Cache set many composable
 */
declare function useCacheSetMany(options?: MutationOptions<void, CacheSetManyInput>): MutationReturn<void, CacheSetManyInput>;
/**
 * Cache delete many composable
 */
declare function useCacheDeleteMany(options?: MutationOptions<number, CacheDeleteManyInput>): MutationReturn<number, CacheDeleteManyInput>;

/**
 * Actions composables
 */

interface OAuthConfig {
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
interface CredentialsConfig {
    /** Product tag (required) */
    product: string;
    /** App tag (required) */
    app: string;
    /** Environment (required) */
    env: string;
    /** Credentials to share */
    credentials: Record<string, unknown>;
}
interface ActionRunInput {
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
interface ActionResult {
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
interface UseActionsReturn {
    isConfigured: Ref<boolean>;
    configureOAuth: (config: OAuthConfig) => Promise<void>;
    shareCredentials: (config: CredentialsConfig) => void;
    removeCredentials: (product: string, app: string, env: string) => void;
    removeOAuth: (product: string, app: string, env: string) => void;
    clearAll: () => void;
}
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
declare function useActions(): UseActionsReturn;
/**
 * Action run composable
 */
declare function useActionRun(options?: MutationOptions<IActionResult, ActionRunInput>): MutationReturn<IActionResult, ActionRunInput>;

/**
 * Session composables
 */

interface SessionStartInput {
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
interface SessionVerifyInput {
    /** Session tag */
    tag: string;
    /** Session token to verify */
    token: string;
    /** Product tag (optional, uses default) */
    product?: string;
    /** Environment (optional, uses default) */
    env?: string;
}
interface SessionRefreshInput {
    /** Session tag */
    tag: string;
    /** Refresh token */
    refreshToken: string;
    /** Product tag (optional, uses default) */
    product?: string;
    /** Environment (optional, uses default) */
    env?: string;
}
interface SessionRevokeInput {
    /** Session tag */
    tag: string;
    /** Session ID to revoke */
    sessionId: string;
    /** Product tag (optional, uses default) */
    product?: string;
    /** Environment (optional, uses default) */
    env?: string;
}
interface SessionRevokeAllInput {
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
interface SessionListInput {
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
interface AutoRefreshConfig {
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
interface AutoRefreshReturn {
    isActive: Ref<boolean>;
    currentToken: Ref<string | null>;
    start: () => void;
    stop: () => void;
}
/**
 * Session start composable
 */
declare function useSessionStart(options?: MutationOptions<ISessionResult, SessionStartInput>): MutationReturn<ISessionResult, SessionStartInput>;
/**
 * Session verify composable
 */
declare function useSessionVerify(options?: MutationOptions<IVerifyResult, SessionVerifyInput>): MutationReturn<IVerifyResult, SessionVerifyInput>;
/**
 * Session refresh composable
 */
declare function useSessionRefresh(options?: MutationOptions<ISessionResult, SessionRefreshInput>): MutationReturn<ISessionResult, SessionRefreshInput>;
/**
 * Session revoke composable
 */
declare function useSessionRevoke(options?: MutationOptions<void, SessionRevokeInput>): MutationReturn<void, SessionRevokeInput>;
/**
 * Session revoke all composable
 */
declare function useSessionRevokeAll(options?: MutationOptions<{
    revokedCount: number;
}, SessionRevokeAllInput>): MutationReturn<{
    revokedCount: number;
}, SessionRevokeAllInput>;
/**
 * Session list composable
 */
declare function useSessionList(options?: MutationOptions<IListSessionsResult, SessionListInput>): MutationReturn<IListSessionsResult, SessionListInput>;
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
declare function useSessionAutoRefresh(config: AutoRefreshConfig): AutoRefreshReturn;

/**
 * Graph database composables
 */

interface GraphConnectionState {
    isConnected: boolean;
    graph: string | null;
    isConnecting: boolean;
    error: Error | null;
}
interface UseGraphReturn {
    connectionState: Ref<GraphConnectionState>;
    connect: (graph: string) => Promise<void>;
    disconnect: () => Promise<void>;
}
interface CreateNodeInput {
    label: string;
    properties: Record<string, unknown>;
    product?: string;
    env?: string;
}
interface CreateNodeResult {
    id: string | number;
    label: string;
    properties: Record<string, unknown>;
}
interface UpdateNodeInput {
    label: string;
    id: string | number;
    properties: Record<string, unknown>;
    product?: string;
    env?: string;
}
interface DeleteNodeInput {
    label: string;
    id: string | number;
    detach?: boolean;
    product?: string;
    env?: string;
}
interface QueryNodesInput {
    label: string;
    where?: Record<string, unknown>;
    orderBy?: {
        property: string;
        direction: 'ASC' | 'DESC';
    }[];
    limit?: number;
    skip?: number;
    product?: string;
    env?: string;
}
interface CreateRelationshipInput {
    type: string;
    from: {
        label: string;
        id: string | number;
    };
    to: {
        label: string;
        id: string | number;
    };
    properties?: Record<string, unknown>;
    product?: string;
    env?: string;
}
interface DeleteRelationshipInput {
    type: string;
    id: string | number;
    product?: string;
    env?: string;
}
interface QueryRelationshipsInput {
    type?: string;
    from?: {
        label: string;
        id: string | number;
    };
    to?: {
        label: string;
        id: string | number;
    };
    where?: Record<string, unknown>;
    limit?: number;
    product?: string;
    env?: string;
}
interface TraverseInput {
    startNode: {
        label: string;
        id: string | number;
    };
    relationship?: string | string[];
    direction?: 'outgoing' | 'incoming' | 'both';
    depth?: number;
    nodeFilter?: Record<string, unknown>;
    limit?: number;
    product?: string;
    env?: string;
}
interface ShortestPathInput {
    from: {
        label: string;
        id: string | number;
    };
    to: {
        label: string;
        id: string | number;
    };
    relationship?: string | string[];
    maxDepth?: number;
    weightProperty?: string;
    product?: string;
    env?: string;
}
interface GraphSubscriptionOptions {
    label: string;
    where?: Record<string, unknown>;
    product?: string;
    env?: string;
}
interface GraphChangeEvent {
    type: 'node_created' | 'node_updated' | 'node_deleted' | 'relationship_created' | 'relationship_deleted';
    label?: string;
    relationshipType?: string;
    id: string | number;
    properties?: Record<string, unknown>;
}
/**
 * Graph connection composable
 */
declare function useGraph(): UseGraphReturn;
/**
 * Create node composable
 */
declare function useCreateNode(options?: MutationOptions<CreateNodeResult, CreateNodeInput>): MutationReturn<CreateNodeResult, CreateNodeInput>;
/**
 * Update node composable
 */
declare function useUpdateNode(options?: MutationOptions<IUpdateNodeResult, UpdateNodeInput>): MutationReturn<IUpdateNodeResult, UpdateNodeInput>;
/**
 * Delete node composable
 */
declare function useDeleteNode(options?: MutationOptions<IDeleteNodeResult, DeleteNodeInput>): MutationReturn<IDeleteNodeResult, DeleteNodeInput>;
/**
 * Query nodes composable
 */
declare function useQueryNodes(options?: MutationOptions<IFindNodesResult, QueryNodesInput>): MutationReturn<IFindNodesResult, QueryNodesInput>;
/**
 * Create relationship composable
 */
declare function useCreateRelationship(options?: MutationOptions<ICreateRelationshipResult, CreateRelationshipInput>): MutationReturn<ICreateRelationshipResult, CreateRelationshipInput>;
/**
 * Delete relationship composable
 */
declare function useDeleteRelationship(options?: MutationOptions<void, DeleteRelationshipInput>): MutationReturn<void, DeleteRelationshipInput>;
/**
 * Query relationships composable
 */
declare function useQueryRelationships(options?: MutationOptions<IFindRelationshipsResult, QueryRelationshipsInput>): MutationReturn<IFindRelationshipsResult, QueryRelationshipsInput>;
/**
 * Traverse graph composable
 */
declare function useTraverse(options?: MutationOptions<ITraverseResult, TraverseInput>): MutationReturn<ITraverseResult, TraverseInput>;
/**
 * Shortest path composable
 */
declare function useShortestPath(options?: MutationOptions<IShortestPathResult, ShortestPathInput>): MutationReturn<IShortestPathResult, ShortestPathInput>;
/**
 * Graph subscription composable
 */
declare function useGraphSubscription(subscribeOptions: GraphSubscriptionOptions, options?: SubscriptionOptions<GraphChangeEvent>): SubscriptionReturn<GraphChangeEvent>;

/**
 * Vector database composables
 */

interface VectorConnectionState {
    isConnected: boolean;
    vector: string | null;
    isConnecting: boolean;
    error: Error | null;
}
interface UseVectorReturn {
    connectionState: Ref<VectorConnectionState>;
    connect: (vector: string) => Promise<void>;
    disconnect: () => Promise<void>;
}
interface VectorQueryInput {
    vector?: number[];
    text?: string;
    topK?: number;
    filter?: IMetadataFilter;
    namespace?: string;
    includeMetadata?: boolean;
    includeVectors?: boolean;
    product?: string;
    env?: string;
}
interface VectorSearchInput {
    text: string;
    topK?: number;
    filter?: IMetadataFilter;
    namespace?: string;
    includeMetadata?: boolean;
    product?: string;
    env?: string;
}
interface VectorUpsertInput {
    vectors: Array<{
        id: string;
        values: number[];
        metadata?: Record<string, unknown>;
    }>;
    namespace?: string;
    product?: string;
    env?: string;
}
interface VectorDeleteInput {
    ids?: string[];
    filter?: IMetadataFilter;
    deleteAll?: boolean;
    namespace?: string;
    product?: string;
    env?: string;
}
interface VectorFetchInput {
    ids: string[];
    namespace?: string;
    product?: string;
    env?: string;
}
interface VectorFetchResult {
    vectors: Array<{
        id: string;
        values: number[];
        metadata?: Record<string, unknown>;
    }>;
}
interface VectorStatsResult {
    totalVectors: number;
    dimensions: number;
    namespaces: string[];
    indexFullness?: number;
}
/**
 * Vector connection composable
 */
declare function useVector(): UseVectorReturn;
/**
 * Vector query composable
 */
declare function useVectorQuery(options?: MutationOptions<IQueryVectorsResult, VectorQueryInput>): MutationReturn<IQueryVectorsResult, VectorQueryInput>;
/**
 * Vector search composable
 */
declare function useVectorSearch(options?: MutationOptions<IQueryVectorsResult, VectorSearchInput>): MutationReturn<IQueryVectorsResult, VectorSearchInput>;
/**
 * Vector upsert composable
 */
declare function useVectorUpsert(options?: MutationOptions<IUpsertVectorsResult, VectorUpsertInput>): MutationReturn<IUpsertVectorsResult, VectorUpsertInput>;
/**
 * Vector delete composable
 */
declare function useVectorDelete(options?: MutationOptions<{
    deletedCount: number;
}, VectorDeleteInput>): MutationReturn<{
    deletedCount: number;
}, VectorDeleteInput>;
/**
 * Vector fetch composable
 */
declare function useVectorFetch(options?: MutationOptions<VectorFetchResult, VectorFetchInput>): MutationReturn<VectorFetchResult, VectorFetchInput>;
/**
 * Vector stats composable
 */
declare function useVectorStats(options?: MutationOptions<VectorStatsResult, void>): MutationReturn<VectorStatsResult, void>;
/**
 * Vector namespaces composable
 */
declare function useVectorNamespaces(options?: MutationOptions<string[], void>): MutationReturn<string[], void>;

/**
 * Message broker composables
 */

interface BrokerConnectionState {
    isConnected: boolean;
    broker: string | null;
    isConnecting: boolean;
    error: Error | null;
}
interface UseBrokerReturn {
    connectionState: Ref<BrokerConnectionState>;
    connect: (broker: string) => Promise<void>;
    disconnect: () => Promise<void>;
}
interface BrokerPublishInput {
    topic: string;
    message: unknown;
    headers?: Record<string, string>;
    key?: string;
    delay?: number;
    product?: string;
    env?: string;
}
interface BrokerSubscribeOptions {
    topic: string;
    group?: string;
    product?: string;
    env?: string;
}
interface BrokerMessage {
    topic: string;
    message: unknown;
    headers?: Record<string, string>;
    key?: string;
    timestamp: string;
    offset?: number;
    partition?: number;
}
/**
 * Broker connection composable
 */
declare function useBroker(): UseBrokerReturn;
/**
 * Broker publish composable
 */
declare function useBrokerPublish(options?: MutationOptions<IPublishResult, BrokerPublishInput>): MutationReturn<IPublishResult, BrokerPublishInput>;
/**
 * Broker subscription composable
 */
declare function useBrokerSubscription(subscribeOptions: BrokerSubscribeOptions, options?: SubscriptionOptions<BrokerMessage>): SubscriptionReturn<BrokerMessage>;

/**
 * Warehouse (cross-database) composables
 */

interface WarehouseQueryInput {
    query: IWarehouseQuery;
    product?: string;
    env?: string;
}
interface WarehouseSelectInput {
    source: IDataSource;
    fields?: string[];
    where?: Record<string, unknown>;
    orderBy?: {
        field: string;
        direction: 'ASC' | 'DESC';
    }[];
    limit?: number;
    offset?: number;
    product?: string;
    env?: string;
}
interface WarehouseInsertInput {
    source: IDataSource;
    data: Record<string, unknown> | Record<string, unknown>[];
    returning?: boolean;
    product?: string;
    env?: string;
}
interface WarehouseUpdateInput {
    source: IDataSource;
    data: Record<string, unknown>;
    where: Record<string, unknown>;
    returning?: boolean;
    product?: string;
    env?: string;
}
interface WarehouseDeleteInput {
    source: IDataSource;
    where: Record<string, unknown>;
    returning?: boolean;
    product?: string;
    env?: string;
}
interface WarehouseUpsertInput {
    source: IDataSource;
    data: Record<string, unknown>;
    returning?: boolean;
    product?: string;
    env?: string;
}
interface WarehouseTransactionInput {
    operations: Omit<IWarehouseQuery, 'transaction'>[];
    product?: string;
    env?: string;
}
interface WarehouseResult<T = Record<string, unknown>> {
    data: T[];
    count?: number;
    meta?: {
        duration: number;
        sources: string[];
        joinStrategy?: string;
    };
}
/**
 * Warehouse query composable
 */
declare function useWarehouseQuery<T = Record<string, unknown>>(options?: MutationOptions<WarehouseResult<T>, WarehouseQueryInput>): MutationReturn<WarehouseResult<T>, WarehouseQueryInput>;
/**
 * Warehouse select composable
 */
declare function useWarehouseSelect<T = Record<string, unknown>>(options?: MutationOptions<WarehouseResult<T>, WarehouseSelectInput>): MutationReturn<WarehouseResult<T>, WarehouseSelectInput>;
/**
 * Warehouse insert composable
 */
declare function useWarehouseInsert<T = Record<string, unknown>>(options?: MutationOptions<WarehouseResult<T>, WarehouseInsertInput>): MutationReturn<WarehouseResult<T>, WarehouseInsertInput>;
/**
 * Warehouse update composable
 */
declare function useWarehouseUpdate<T = Record<string, unknown>>(options?: MutationOptions<WarehouseResult<T>, WarehouseUpdateInput>): MutationReturn<WarehouseResult<T>, WarehouseUpdateInput>;
/**
 * Warehouse delete composable
 */
declare function useWarehouseDelete<T = Record<string, unknown>>(options?: MutationOptions<WarehouseResult<T>, WarehouseDeleteInput>): MutationReturn<WarehouseResult<T>, WarehouseDeleteInput>;
/**
 * Warehouse upsert composable
 */
declare function useWarehouseUpsert<T = Record<string, unknown>>(options?: MutationOptions<WarehouseResult<T>, WarehouseUpsertInput>): MutationReturn<WarehouseResult<T>, WarehouseUpsertInput>;
/**
 * Warehouse transaction composable
 */
declare function useWarehouseTransaction<T = Record<string, unknown>>(options?: MutationOptions<WarehouseResult<T>, WarehouseTransactionInput>): MutationReturn<WarehouseResult<T>, WarehouseTransactionInput>;

/**
 * Resilience (quotas, health) composables
 */

interface QuotaRunInput {
    /** Quota tag */
    tag: string;
    /** Input data for the quota operation */
    input: Record<string, unknown>;
    /** Product tag (optional, uses default) */
    product?: string;
    /** Environment (optional, uses default) */
    env?: string;
}
interface QuotaCheckInput {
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
interface QuotaStatusInput {
    /** Quota tag */
    tag: string;
    /** Identifier (user ID, API key, etc.) */
    identifier: string;
    /** Product tag (optional, uses default) */
    product?: string;
    /** Environment (optional, uses default) */
    env?: string;
}
interface QuotaSubscribeOptions {
    /** Quota tag */
    tag: string;
    /** Identifier to watch */
    identifier: string;
    /** Product tag (optional, uses default) */
    product?: string;
    /** Environment (optional, uses default) */
    env?: string;
}
interface FallbackRunInput {
    /** Fallback tag */
    tag: string;
    /** Input data for the fallback operation */
    input: Record<string, unknown>;
    /** Product tag (optional, uses default) */
    product?: string;
    /** Environment (optional, uses default) */
    env?: string;
}
interface HealthStatusInput {
    /** Healthcheck tag */
    tag: string;
    /** Product tag (optional, uses default) */
    product?: string;
    /** Environment (optional, uses default) */
    env?: string;
}
interface HealthSubscribeOptions {
    /** Healthcheck tag */
    tag: string;
    /** Product tag (optional, uses default) */
    product?: string;
    /** Environment (optional, uses default) */
    env?: string;
}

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
declare function useQuotaRun<T = unknown>(options?: MutationOptions<IQuotaRunResult<T>, QuotaRunInput>): MutationReturn<IQuotaRunResult<T>, QuotaRunInput>;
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
declare function useQuotaCheck(options?: MutationOptions<IQuotaCheckResult, QuotaCheckInput>): MutationReturn<IQuotaCheckResult, QuotaCheckInput>;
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
declare function useQuotaStatus(statusOptions: QuotaStatusInput, queryOptions?: QueryOptions<IQuotaCheckResult>): QueryReturn<IQuotaCheckResult>;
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
declare function useQuotaSubscription(subscribeOptions: QuotaSubscribeOptions, hookOptions?: SubscriptionOptions<IQuotaChangeEvent>): SubscriptionReturn<IQuotaChangeEvent>;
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
declare function useFallbackRun<T = unknown>(options?: MutationOptions<IFallbackRunResult<T>, FallbackRunInput>): MutationReturn<IFallbackRunResult<T>, FallbackRunInput>;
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
declare function useHealthStatus(healthOptions: HealthStatusInput, queryOptions?: QueryOptions<IHealthStatusResult>): QueryReturn<IHealthStatusResult>;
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
declare function useHealthSubscription(subscribeOptions: HealthSubscribeOptions, hookOptions?: SubscriptionOptions<IHealthChangeEvent>): SubscriptionReturn<IHealthChangeEvent>;

/**
 * Notifications composables
 */

/**
 * Push notification input
 */
interface PushNotificationInput extends Omit<IPushOptions, 'product' | 'env'> {
    product?: string;
    env?: string;
}
/**
 * Email notification input
 */
interface EmailNotificationInput extends Omit<IEmailOptions, 'product' | 'env'> {
    product?: string;
    env?: string;
}
/**
 * SMS notification input
 */
interface SmsNotificationInput extends Omit<ISmsOptions, 'product' | 'env'> {
    product?: string;
    env?: string;
}
/**
 * Callback notification input
 */
interface CallbackNotificationInput extends Omit<ICallbackOptions, 'product' | 'env'> {
    product?: string;
    env?: string;
}
/**
 * Multi-channel notification input
 */
interface MultiChannelNotificationInput {
    /** Product tag (required for multi-channel) */
    product: string;
    /** Environment (required for multi-channel) */
    env: string;
    /** Notification tag */
    notification: string;
    /** Channels to send to */
    channels: {
        push?: IPushNotificationInput;
        email?: IEmailNotificationInput;
        sms?: ISmsNotificationInput;
        callback?: ICallbackNotificationInput;
    };
    /** Session ID for tracking */
    session?: string;
    /** Whether to use cache */
    cache?: boolean;
}
/**
 * Push notification composable
 *
 * @example
 * ```vue
 * <script setup>
 * import { usePushNotification } from '@ductape/vue';
 *
 * const { mutate: sendPush, isLoading, error } = usePushNotification({
 *   onSuccess: () => console.log('Push notification sent!')
 * });
 *
 * const notifyUser = (deviceToken) => {
 *   sendPush({
 *     notification: 'order-confirmation',
 *     input: {
 *       device_tokens: [deviceToken],
 *       title: { text: 'Order Confirmed!' },
 *       body: { text: 'Your order has been confirmed' },
 *       data: { orderId: '12345' }
 *     }
 *   });
 * };
 * </script>
 *
 * <template>
 *   <button @click="notifyUser(user.deviceToken)" :disabled="isLoading">
 *     Send Notification
 *   </button>
 * </template>
 * ```
 */
declare function usePushNotification(options?: MutationOptions<INotificationResult, PushNotificationInput>): MutationReturn<INotificationResult, PushNotificationInput>;
/**
 * Email notification composable
 *
 * @example
 * ```vue
 * <script setup>
 * import { useEmailNotification } from '@ductape/vue';
 *
 * const { mutate: sendEmail, isLoading } = useEmailNotification({
 *   onSuccess: () => console.log('Email sent!')
 * });
 *
 * const sendWelcomeEmail = (user) => {
 *   sendEmail({
 *     notification: 'welcome-email',
 *     input: {
 *       recipients: [user.email],
 *       subject: { text: 'Welcome to our platform!' },
 *       template: {
 *         name: user.name,
 *         features: ['Feature 1', 'Feature 2']
 *       }
 *     }
 *   });
 * };
 * </script>
 *
 * <template>
 *   <button @click="sendWelcomeEmail(user)" :disabled="isLoading">
 *     Send Welcome Email
 *   </button>
 * </template>
 * ```
 */
declare function useEmailNotification(options?: MutationOptions<INotificationResult, EmailNotificationInput>): MutationReturn<INotificationResult, EmailNotificationInput>;
/**
 * SMS notification composable
 *
 * @example
 * ```vue
 * <script setup>
 * import { useSmsNotification } from '@ductape/vue';
 *
 * const { mutate: sendSms, isLoading } = useSmsNotification({
 *   onSuccess: () => console.log('SMS sent!')
 * });
 *
 * const send2FACode = (phone, code) => {
 *   sendSms({
 *     notification: '2fa-code',
 *     input: {
 *       recipients: [phone],
 *       body: { code }
 *     }
 *   });
 * };
 * </script>
 *
 * <template>
 *   <button @click="send2FACode(user.phone, '123456')" :disabled="isLoading">
 *     Send Verification Code
 *   </button>
 * </template>
 * ```
 */
declare function useSmsNotification(options?: MutationOptions<INotificationResult, SmsNotificationInput>): MutationReturn<INotificationResult, SmsNotificationInput>;
/**
 * Callback/webhook notification composable
 *
 * @example
 * ```vue
 * <script setup>
 * import { useCallbackNotification } from '@ductape/vue';
 *
 * const { mutate: sendWebhook, isLoading } = useCallbackNotification({
 *   onSuccess: () => console.log('Webhook triggered!')
 * });
 *
 * const notifySystem = (alertData) => {
 *   sendWebhook({
 *     notification: 'system-alert',
 *     input: {
 *       url: 'https://example.com/webhooks/alerts',
 *       method: 'POST',
 *       headers: { 'Authorization': 'Bearer token' },
 *       body: alertData
 *     }
 *   });
 * };
 * </script>
 *
 * <template>
 *   <button @click="notifySystem({ type: 'error', message: 'System down' })" :disabled="isLoading">
 *     Send Alert
 *   </button>
 * </template>
 * ```
 */
declare function useCallbackNotification(options?: MutationOptions<INotificationResult, CallbackNotificationInput>): MutationReturn<INotificationResult, CallbackNotificationInput>;
/**
 * Multi-channel notification composable
 *
 * Send notifications across multiple channels (push, email, SMS, callback) in parallel.
 *
 * @example
 * ```vue
 * <script setup>
 * import { useMultiChannelNotification } from '@ductape/vue';
 *
 * const { mutate: sendNotifications, isLoading, data } = useMultiChannelNotification({
 *   onSuccess: (results) => {
 *     console.log('Push result:', results.push?.success);
 *     console.log('Email result:', results.email?.success);
 *     console.log('SMS result:', results.sms?.success);
 *   }
 * });
 *
 * const notifyOrderShipped = (order, user) => {
 *   sendNotifications({
 *     channels: {
 *       push: {
 *         notification: 'order-shipped',
 *         input: {
 *           device_tokens: [user.deviceToken],
 *           title: { text: 'Order Shipped!' },
 *           body: { text: `Order #${order.id} is on the way` }
 *         }
 *       },
 *       email: {
 *         notification: 'order-shipped-email',
 *         input: {
 *           recipients: [user.email],
 *           subject: { text: 'Your order has shipped' },
 *           template: { orderId: order.id, trackingNumber: order.tracking }
 *         }
 *       },
 *       sms: {
 *         notification: 'order-shipped-sms',
 *         input: {
 *           recipients: [user.phone],
 *           body: { orderId: order.id, tracking: order.tracking }
 *         }
 *       }
 *     }
 *   });
 * };
 * </script>
 *
 * <template>
 *   <button @click="notifyOrderShipped(order, user)" :disabled="isLoading">
 *     Notify Customer
 *   </button>
 *   <div v-if="data">
 *     <p v-if="data.push?.success">Push: ✓</p>
 *     <p v-if="data.email?.success">Email: ✓</p>
 *     <p v-if="data.sms?.success">SMS: ✓</p>
 *   </div>
 * </template>
 * ```
 */
declare function useMultiChannelNotification(options?: MutationOptions<Record<string, INotificationResult>, MultiChannelNotificationInput>): MutationReturn<Record<string, INotificationResult>, MultiChannelNotificationInput>;

export { type ActionResult, type ActionRunInput, type AgentRunInput, type AgentSignalInput, type AgentStatusInput, type AgentStreamOptions, type AgentStreamReturn, type AutoRefreshConfig, type AutoRefreshReturn, type BrokerConnectionState, type BrokerMessage, type BrokerPublishInput, type BrokerSubscribeOptions, type CacheDeleteInput, type CacheDeleteManyInput, type CacheExistsInput, type CacheGetInput, type CacheGetManyInput, type CacheGetResult, type CacheSetInput, type CacheSetManyInput, type CallbackNotificationInput, type CreateNodeInput, type CreateNodeResult, type CreateRelationshipInput, type CredentialsConfig, DUCTAPE_INJECTION_KEY, type DatabaseConnectionState, type DatabaseSubscriptionOptions, type DeleteInput, type DeleteNodeInput, type DeleteRelationshipInput, type DownloadInput, type DuctapePluginOptions, type EmailNotificationInput, type FallbackRunInput, type GraphChangeEvent, type GraphConnectionState, type GraphSubscriptionOptions, type HealthStatusInput, type HealthSubscribeOptions, type InsertInput, type ListFilesInput, type MultiChannelNotificationInput, type MutationOptions, type MutationReturn, type OAuthConfig, type PushNotificationInput, type QueryNodesInput, type QueryOptions, type QueryRelationshipsInput, type QueryReturn, type QuotaCheckInput, type QuotaRunInput, type QuotaStatusInput, type QuotaSubscribeOptions, type SessionListInput, type SessionRefreshInput, type SessionRevokeAllInput, type SessionRevokeInput, type SessionStartInput, type SessionVerifyInput, type ShortestPathInput, type SignedUrlInput, type SmsNotificationInput, type StorageDeleteInput, type SubscriptionOptions, type SubscriptionReturn, type TraverseInput, type UpdateInput, type UpdateNodeInput, type UploadInput, type UploadOptions, type UploadProgress, type UploadReturn, type UseActionsReturn, type UseBrokerReturn, type UseDatabaseReturn, type UseGraphReturn, type UseVectorReturn, type VectorConnectionState, type VectorDeleteInput, type VectorFetchInput, type VectorFetchResult, type VectorQueryInput, type VectorSearchInput, type VectorStatsResult, type VectorUpsertInput, type WarehouseDeleteInput, type WarehouseInsertInput, type WarehouseQueryInput, type WarehouseResult, type WarehouseSelectInput, type WarehouseTransactionInput, type WarehouseUpdateInput, type WarehouseUpsertInput, type WorkflowCancelInput, type WorkflowExecuteInput, type WorkflowSignalInput, type WorkflowStatus, type WorkflowStatusEvent, type WorkflowStatusInput, type WorkflowSubscriptionOptions, createDuctape, useActionRun, useActions, useAgentRun, useAgentSignal, useAgentStatus, useAgentStream, useBroker, useBrokerPublish, useBrokerSubscription, useCacheDelete, useCacheDeleteMany, useCacheExists, useCacheGet, useCacheGetMany, useCacheSet, useCacheSetMany, useCallbackNotification, useCreateNode, useCreateRelationship, useDatabase, useDatabaseDelete, useDatabaseInsert, useDatabaseQuery, useDatabaseSubscription, useDatabaseUpdate, useDeleteNode, useDeleteRelationship, useDownload, useDuctape, useEmailNotification, useFallbackRun, useGraph, useGraphSubscription, useHealthStatus, useHealthSubscription, useListFiles, useMultiChannelNotification, useMutation, usePushNotification, useQuery, useQueryNodes, useQueryRelationships, useQuotaCheck, useQuotaRun, useQuotaStatus, useQuotaSubscription, useSessionAutoRefresh, useSessionList, useSessionRefresh, useSessionRevoke, useSessionRevokeAll, useSessionStart, useSessionVerify, useShortestPath, useSignedUrl, useSmsNotification, useStorageDelete, useSubscription, useTraverse, useUpdateNode, useUpload, useVector, useVectorDelete, useVectorFetch, useVectorNamespaces, useVectorQuery, useVectorSearch, useVectorStats, useVectorUpsert, useWarehouseDelete, useWarehouseInsert, useWarehouseQuery, useWarehouseSelect, useWarehouseTransaction, useWarehouseUpdate, useWarehouseUpsert, useWorkflowCancel, useWorkflowExecute, useWorkflowSignal, useWorkflowStatus, useWorkflowSubscription };
