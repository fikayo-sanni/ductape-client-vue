// src/plugin/DuctapePlugin.ts
import { ref } from "vue";
import {
  Ductape
} from "@ductape/client";
var DUCTAPE_INJECTION_KEY = /* @__PURE__ */ Symbol("ductape");
function createDuctape(options) {
  const { autoConnect = false, ...config } = options;
  return {
    install(app) {
      const client = new Ductape(config);
      const connectionState = ref("disconnected");
      const isConnected = ref(false);
      const error = ref(null);
      const unsubscribe = client.onConnectionChange((event) => {
        connectionState.value = event.state;
        isConnected.value = event.state === "connected";
        error.value = event.error || null;
      });
      const connect = async () => {
        try {
          error.value = null;
          await client.connect();
        } catch (err) {
          error.value = err instanceof Error ? err : new Error(String(err));
          throw err;
        }
      };
      const disconnect = () => {
        client.disconnect();
      };
      const instance = {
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
        disconnect
      };
      app.provide(DUCTAPE_INJECTION_KEY, instance);
      app.config.globalProperties.$ductape = instance;
      if (autoConnect) {
        connect().catch((err) => {
          console.error("Ductape auto-connect failed:", err);
        });
      }
      app.unmount = /* @__PURE__ */ ((originalUnmount) => {
        return function() {
          unsubscribe();
          disconnect();
          return originalUnmount.call(this);
        };
      })(app.unmount);
    }
  };
}

// src/composables/useDuctape.ts
import { inject } from "vue";
function useDuctape() {
  const instance = inject(DUCTAPE_INJECTION_KEY);
  if (!instance) {
    throw new Error(
      "Ductape not installed. Make sure to install the plugin with app.use(createDuctape(...))"
    );
  }
  return instance;
}

// src/composables/useQuery.ts
import { ref as ref2, watch, onUnmounted, computed } from "vue";
function useQuery(_key, queryFn, options = {}) {
  const {
    immediate = true,
    enabled = true,
    refetchInterval,
    onSuccess,
    onError
  } = options;
  const { client, isReady } = useDuctape();
  const data = ref2(null);
  const isLoading = ref2(false);
  const isFetched = ref2(false);
  const error = ref2(null);
  let intervalHandle = null;
  const isEnabled = computed(() => {
    if (typeof enabled === "boolean") return enabled;
    return enabled.value;
  });
  const refetch = async () => {
    if (!isReady || !isEnabled.value) return;
    isLoading.value = true;
    error.value = null;
    try {
      const result = await queryFn(client);
      data.value = result;
      isFetched.value = true;
      onSuccess?.(result);
    } catch (err) {
      const queryError = err instanceof Error ? err : new Error(String(err));
      error.value = queryError;
      onError?.(queryError);
    } finally {
      isLoading.value = false;
    }
  };
  watch(
    isEnabled,
    (newEnabled) => {
      if (newEnabled && !isFetched.value) {
        refetch();
      }
    },
    { immediate: immediate && isEnabled.value }
  );
  if (refetchInterval && refetchInterval > 0) {
    intervalHandle = setInterval(() => {
      if (isEnabled.value) {
        refetch();
      }
    }, refetchInterval);
  }
  onUnmounted(() => {
    if (intervalHandle) {
      clearInterval(intervalHandle);
    }
  });
  return {
    data,
    isLoading,
    isFetched,
    error,
    refetch
  };
}

// src/composables/useMutation.ts
import { ref as ref3 } from "vue";
function useMutation(mutationFn, options = {}) {
  const { onSuccess, onError, onSettled } = options;
  const { client, isReady } = useDuctape();
  const data = ref3(null);
  const isLoading = ref3(false);
  const isSuccess = ref3(false);
  const isError = ref3(false);
  const error = ref3(null);
  const reset = () => {
    data.value = null;
    isLoading.value = false;
    isSuccess.value = false;
    isError.value = false;
    error.value = null;
  };
  const mutateAsync = async (variables) => {
    if (!isReady) {
      throw new Error("Ductape client not ready");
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
  const mutate = async (variables) => {
    try {
      return await mutateAsync(variables);
    } catch {
      return data.value;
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
    reset
  };
}

// src/composables/useSubscription.ts
import { ref as ref4, watch as watch2, onUnmounted as onUnmounted2, computed as computed2 } from "vue";
function useSubscription(subscribeFn, subscribeOptions, options = {}) {
  const { enabled = true, onData, onError } = options;
  const { client, isReady, isConnected } = useDuctape();
  const data = ref4(null);
  const isSubscribed = ref4(false);
  const error = ref4(null);
  let subscription = null;
  const isEnabled = computed2(() => {
    if (typeof enabled === "boolean") return enabled;
    return enabled.value;
  });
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
  const unsubscribe = () => {
    if (subscription) {
      subscription.unsubscribe();
      subscription = null;
      isSubscribed.value = false;
    }
  };
  const resubscribe = () => {
    unsubscribe();
    subscribe();
  };
  watch2(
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
  onUnmounted2(() => {
    unsubscribe();
  });
  return {
    data,
    isSubscribed,
    error,
    unsubscribe,
    resubscribe
  };
}

// src/composables/useDatabase.ts
import { ref as ref5 } from "vue";
function useDatabase() {
  const { client, isReady } = useDuctape();
  const connectionState = ref5({
    isConnected: false,
    isConnecting: false,
    database: null,
    error: null
  });
  const connect = async (database) => {
    if (!isReady) {
      throw new Error("Ductape client not ready");
    }
    connectionState.value = {
      ...connectionState.value,
      isConnecting: true,
      error: null
    };
    try {
      await client.databases.connect({ database });
      connectionState.value = {
        isConnected: true,
        isConnecting: false,
        database,
        error: null
      };
    } catch (err) {
      connectionState.value = {
        isConnected: false,
        isConnecting: false,
        database: null,
        error: err instanceof Error ? err : new Error(String(err))
      };
      throw err;
    }
  };
  const disconnect = async () => {
    if (!isReady) return;
    await client.databases.disconnect();
    connectionState.value = {
      isConnected: false,
      isConnecting: false,
      database: null,
      error: null
    };
  };
  return {
    connectionState,
    connect,
    disconnect
  };
}
function useDatabaseQuery(key, queryOptions, options = {}) {
  return useQuery(
    key,
    (client) => client.databases.query(queryOptions),
    options
  );
}
function useDatabaseInsert(options = {}) {
  return useMutation(
    (client, { table, data }) => client.databases.insert({ table, data }),
    options
  );
}
function useDatabaseUpdate(options = {}) {
  return useMutation(
    (client, { table, where, data }) => client.databases.update({ table, where, data }),
    options
  );
}
function useDatabaseDelete(options = {}) {
  return useMutation(
    (client, { table, where }) => client.databases.delete({ table, where }),
    options
  );
}
function useDatabaseSubscription(subscribeOptions, options = {}) {
  return useSubscription(
    (client, opts, callback) => client.databases.subscribe(opts, callback),
    subscribeOptions,
    options
  );
}

// src/composables/useWorkflows.ts
function useWorkflowExecute(options = {}) {
  return useMutation(
    (client, input) => client.workflows.execute(input),
    options
  );
}
function useWorkflowStatus(statusOptions, options = {}) {
  return useQuery(
    ["workflow-status", statusOptions.workflow, statusOptions.executionId],
    (client) => client.workflows.status(statusOptions),
    options
  );
}
function useWorkflowSubscription(subscribeOptions, options = {}) {
  return useSubscription(
    (client, opts, callback) => client.workflows.subscribe(opts, callback),
    subscribeOptions,
    options
  );
}
function useWorkflowSignal(options = {}) {
  return useMutation(
    (client, input) => client.workflows.signal(input),
    options
  );
}
function useWorkflowCancel(options = {}) {
  return useMutation(
    (client, input) => client.workflows.cancel(input),
    options
  );
}

// src/composables/useAgents.ts
import { ref as ref6 } from "vue";
function useAgentRun(options = {}) {
  return useMutation(
    (client, input) => client.agents.run({
      tag: input.agent,
      input: input.input,
      sessionId: input.sessionId,
      product: input.product,
      env: input.env
    }),
    options
  );
}
function useAgentStatus(statusOptions, options = {}) {
  return useQuery(
    ["agent-status", statusOptions.agent, statusOptions.executionId],
    (client) => client.agents.status({
      tag: statusOptions.agent,
      executionId: statusOptions.executionId,
      product: statusOptions.product,
      env: statusOptions.env
    }),
    options
  );
}
function useAgentSignal(options = {}) {
  return useMutation(
    (client, input) => client.agents.signal({
      tag: input.agent,
      executionId: input.executionId,
      signal: input.signal,
      data: input.data,
      product: input.product,
      env: input.env
    }),
    options
  );
}
function useAgentStream(options = {}) {
  const { onEvent, onComplete, onError } = options;
  const { client, isReady } = useDuctape();
  const events = ref6([]);
  const isStreaming = ref6(false);
  const result = ref6(null);
  const error = ref6(null);
  let abortController = null;
  const stream = async (input) => {
    if (!isReady) {
      throw new Error("Ductape client not ready");
    }
    events.value = [];
    result.value = null;
    error.value = null;
    isStreaming.value = true;
    abortController = new AbortController();
    try {
      const generator = client.agents.stream({
        tag: input.agent,
        input: input.input,
        sessionId: input.sessionId
      });
      for await (const event of generator) {
        if (abortController.signal.aborted) break;
        const streamEvent = {
          type: event.type,
          data: event.data
        };
        events.value.push(streamEvent);
        onEvent?.(streamEvent);
        if (event.type === "complete" || event.type === "agent_complete") {
          const eventData = event.data;
          if (eventData) {
            result.value = eventData;
            streamEvent.result = eventData;
            onComplete?.(eventData);
          }
        }
      }
    } catch (err) {
      const streamError = err instanceof Error ? err : new Error(String(err));
      error.value = streamError;
      onError?.(streamError);
    } finally {
      isStreaming.value = false;
      abortController = null;
    }
  };
  const cancel = () => {
    if (abortController) {
      abortController.abort();
    }
  };
  return {
    events,
    isStreaming,
    result,
    error,
    stream,
    cancel
  };
}

// src/composables/useStorage.ts
import { ref as ref7 } from "vue";
function useUpload(options = {}) {
  const { onProgress, onSuccess, onError } = options;
  const { client, isReady } = useDuctape();
  const progress = ref7(null);
  const isUploading = ref7(false);
  const result = ref7(null);
  const error = ref7(null);
  let abortController = null;
  const upload = async (input) => {
    if (!isReady) {
      throw new Error("Ductape client not ready");
    }
    progress.value = { loaded: 0, total: 0, percentage: 0 };
    isUploading.value = true;
    result.value = null;
    error.value = null;
    abortController = new AbortController();
    try {
      const uploadResult = await client.storage.upload(
        {
          storage: input.storage,
          fileName: input.fileName,
          data: input.data,
          mimeType: input.mimeType,
          metadata: input.metadata,
          public: input.public,
          product: input.product,
          env: input.env
        },
        (progressEvent) => {
          progress.value = {
            loaded: progressEvent.loaded,
            total: progressEvent.total,
            percentage: progressEvent.percentage
          };
          onProgress?.(progress.value);
        }
      );
      result.value = uploadResult;
      onSuccess?.(uploadResult);
      return uploadResult;
    } catch (err) {
      const uploadError = err instanceof Error ? err : new Error(String(err));
      error.value = uploadError;
      onError?.(uploadError);
      throw uploadError;
    } finally {
      isUploading.value = false;
      abortController = null;
    }
  };
  const cancel = () => {
    if (abortController) {
      abortController.abort();
    }
  };
  return {
    progress,
    isUploading,
    result,
    error,
    upload,
    cancel
  };
}
function useDownload(options = {}) {
  return useMutation(
    (client, input) => client.storage.download(input),
    options
  );
}
function useStorageDelete(options = {}) {
  return useMutation(
    (client, input) => client.storage.remove(input),
    options
  );
}
function useListFiles(options = {}) {
  return useMutation(
    (client, input) => client.storage.listFiles(input),
    options
  );
}
function useSignedUrl(options = {}) {
  return useMutation(
    (client, input) => client.storage.getSignedUrl(input),
    options
  );
}

// src/composables/useCache.ts
function useCacheGet(cacheKey, getOptions, options = {}) {
  return useQuery(
    ["cache", cacheKey, getOptions.key],
    async (client) => {
      return client.cache.get(getOptions);
    },
    options
  );
}
function useCacheSet(options = {}) {
  return useMutation(
    (client, input) => client.cache.set(input),
    options
  );
}
function useCacheDelete(options = {}) {
  return useMutation(
    (client, input) => client.cache.delete(input),
    options
  );
}
function useCacheExists(options = {}) {
  return useMutation(
    (client, input) => client.cache.exists(input),
    options
  );
}
function useCacheGetMany(options = {}) {
  return useMutation(
    (client, input) => client.cache.getMany(input),
    options
  );
}
function useCacheSetMany(options = {}) {
  return useMutation(
    (client, input) => client.cache.setMany(input),
    options
  );
}
function useCacheDeleteMany(options = {}) {
  return useMutation(
    (client, input) => client.cache.deleteMany(input),
    options
  );
}

// src/composables/useActions.ts
import { ref as ref8 } from "vue";
function useActions() {
  const { client, isReady } = useDuctape();
  const isConfigured = ref8(false);
  const configureOAuth = async (config) => {
    if (!isReady) {
      throw new Error("Ductape client not ready");
    }
    await client.actions.oauth(config);
    isConfigured.value = true;
  };
  const shareCredentials = (config) => {
    if (!isReady) {
      throw new Error("Ductape client not ready");
    }
    client.actions.share(config);
    isConfigured.value = true;
  };
  const removeCredentials = (product, app, env) => {
    if (!isReady) return;
    client.actions.removeSharedCredentials(product, app, env);
  };
  const removeOAuth = (product, app, env) => {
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
    clearAll
  };
}
function useActionRun(options = {}) {
  return useMutation(
    (client, input) => client.actions.run(input),
    options
  );
}

// src/composables/useSessions.ts
import { ref as ref9, onUnmounted as onUnmounted3 } from "vue";
function useSessionStart(options = {}) {
  return useMutation(
    (client, input) => client.sessions.start(input),
    options
  );
}
function useSessionVerify(options = {}) {
  return useMutation(
    (client, input) => client.sessions.verify(input),
    options
  );
}
function useSessionRefresh(options = {}) {
  return useMutation(
    (client, input) => client.sessions.refresh(input),
    options
  );
}
function useSessionRevoke(options = {}) {
  return useMutation(
    (client, input) => client.sessions.revoke(input),
    options
  );
}
function useSessionRevokeAll(options = {}) {
  return useMutation(
    (client, input) => client.sessions.revokeAll(input),
    options
  );
}
function useSessionList(options = {}) {
  return useMutation(
    (client, input) => client.sessions.listActive(input),
    options
  );
}
function useSessionAutoRefresh(config) {
  const { client, isReady } = useDuctape();
  const isActive = ref9(false);
  const currentToken = ref9(null);
  const start = () => {
    if (!isReady || isActive.value) return;
    isActive.value = true;
    client.sessions.enableAutoRefresh({
      tag: config.tag,
      refreshToken: config.refreshToken,
      refreshBefore: config.refreshBefore,
      onRefresh: (result) => {
        currentToken.value = result.token ?? null;
        config.onRefresh?.(result);
      },
      onError: config.onError
    });
  };
  const stop = () => {
    if (!isReady) return;
    client.sessions.stopAutoRefresh();
    isActive.value = false;
  };
  onUnmounted3(() => {
    stop();
  });
  return {
    isActive,
    currentToken,
    start,
    stop
  };
}

// src/composables/useGraphs.ts
import { ref as ref10 } from "vue";
function useGraph() {
  const { client, isReady } = useDuctape();
  const connectionState = ref10({
    isConnected: false,
    graph: null,
    isConnecting: false,
    error: null
  });
  const connect = async (graph) => {
    if (!isReady) {
      throw new Error("Ductape client not ready");
    }
    connectionState.value = {
      ...connectionState.value,
      isConnecting: true,
      error: null
    };
    try {
      await client.graphs.connect({ graph });
      connectionState.value = {
        isConnected: true,
        graph,
        isConnecting: false,
        error: null
      };
    } catch (err) {
      connectionState.value = {
        isConnected: false,
        graph: null,
        isConnecting: false,
        error: err instanceof Error ? err : new Error(String(err))
      };
      throw err;
    }
  };
  const disconnect = async () => {
    if (!isReady) return;
    await client.graphs.disconnect();
    connectionState.value = {
      isConnected: false,
      graph: null,
      isConnecting: false,
      error: null
    };
  };
  return {
    connectionState,
    connect,
    disconnect
  };
}
function useCreateNode(options = {}) {
  return useMutation(
    (client, input) => client.graphs.createNode(input),
    options
  );
}
function useUpdateNode(options = {}) {
  return useMutation(
    (client, input) => client.graphs.updateNode(input),
    options
  );
}
function useDeleteNode(options = {}) {
  return useMutation(
    (client, input) => client.graphs.deleteNode(input),
    options
  );
}
function useQueryNodes(options = {}) {
  return useMutation(
    (client, input) => client.graphs.queryNodes(input),
    options
  );
}
function useCreateRelationship(options = {}) {
  return useMutation(
    (client, input) => client.graphs.createRelationship(input),
    options
  );
}
function useDeleteRelationship(options = {}) {
  return useMutation(
    (client, input) => client.graphs.deleteRelationship(input),
    options
  );
}
function useQueryRelationships(options = {}) {
  return useMutation(
    (client, input) => client.graphs.queryRelationships(input),
    options
  );
}
function useTraverse(options = {}) {
  return useMutation(
    (client, input) => client.graphs.traverse(input),
    options
  );
}
function useShortestPath(options = {}) {
  return useMutation(
    (client, input) => client.graphs.shortestPath(input),
    options
  );
}
function useGraphSubscription(subscribeOptions, options = {}) {
  return useSubscription(
    (client, opts, callback) => client.graphs.subscribe(opts, callback),
    subscribeOptions,
    options
  );
}

// src/composables/useVectors.ts
import { ref as ref11 } from "vue";
function useVector() {
  const { client, isReady } = useDuctape();
  const connectionState = ref11({
    isConnected: false,
    vector: null,
    isConnecting: false,
    error: null
  });
  const connect = async (vector) => {
    if (!isReady) {
      throw new Error("Ductape client not ready");
    }
    connectionState.value = {
      ...connectionState.value,
      isConnecting: true,
      error: null
    };
    try {
      await client.vectors.connect({ vector });
      connectionState.value = {
        isConnected: true,
        vector,
        isConnecting: false,
        error: null
      };
    } catch (err) {
      connectionState.value = {
        isConnected: false,
        vector: null,
        isConnecting: false,
        error: err instanceof Error ? err : new Error(String(err))
      };
      throw err;
    }
  };
  const disconnect = async () => {
    if (!isReady) return;
    await client.vectors.disconnect();
    connectionState.value = {
      isConnected: false,
      vector: null,
      isConnecting: false,
      error: null
    };
  };
  return {
    connectionState,
    connect,
    disconnect
  };
}
function useVectorQuery(options = {}) {
  return useMutation(
    (client, input) => client.vectors.query(input),
    options
  );
}
function useVectorSearch(options = {}) {
  return useMutation(
    (client, input) => client.vectors.search(input),
    options
  );
}
function useVectorUpsert(options = {}) {
  return useMutation(
    (client, input) => client.vectors.upsert(input),
    options
  );
}
function useVectorDelete(options = {}) {
  return useMutation(
    (client, input) => client.vectors.delete(input),
    options
  );
}
function useVectorFetch(options = {}) {
  return useMutation(
    (client, input) => client.vectors.fetch(input),
    options
  );
}
function useVectorStats(options = {}) {
  return useMutation(
    (client) => client.vectors.getStats(),
    options
  );
}
function useVectorNamespaces(options = {}) {
  return useMutation(
    (client) => client.vectors.listNamespaces(),
    options
  );
}

// src/composables/useBrokers.ts
import { ref as ref12 } from "vue";
function useBroker() {
  const { client, isReady } = useDuctape();
  const connectionState = ref12({
    isConnected: false,
    broker: null,
    isConnecting: false,
    error: null
  });
  const connect = async (broker) => {
    if (!isReady) {
      throw new Error("Ductape client not ready");
    }
    connectionState.value = {
      ...connectionState.value,
      isConnecting: true,
      error: null
    };
    try {
      await client.brokers.connect({ broker });
      connectionState.value = {
        isConnected: true,
        broker,
        isConnecting: false,
        error: null
      };
    } catch (err) {
      connectionState.value = {
        isConnected: false,
        broker: null,
        isConnecting: false,
        error: err instanceof Error ? err : new Error(String(err))
      };
      throw err;
    }
  };
  const disconnect = async () => {
    if (!isReady) return;
    await client.brokers.disconnect();
    connectionState.value = {
      isConnected: false,
      broker: null,
      isConnecting: false,
      error: null
    };
  };
  return {
    connectionState,
    connect,
    disconnect
  };
}
function useBrokerPublish(options = {}) {
  return useMutation(
    (client, input) => client.brokers.publish(input),
    options
  );
}
function useBrokerSubscription(subscribeOptions, options = {}) {
  return useSubscription(
    (client, opts, callback) => client.brokers.subscribe(opts, callback),
    subscribeOptions,
    options
  );
}

// src/composables/useWarehouse.ts
function useWarehouseQuery(options = {}) {
  return useMutation(
    (client, input) => client.warehouse.query(input),
    options
  );
}
function useWarehouseSelect(options = {}) {
  return useMutation(
    (client, input) => client.warehouse.select(input),
    options
  );
}
function useWarehouseInsert(options = {}) {
  return useMutation(
    (client, input) => client.warehouse.insert(input),
    options
  );
}
function useWarehouseUpdate(options = {}) {
  return useMutation(
    (client, input) => client.warehouse.update(input),
    options
  );
}
function useWarehouseDelete(options = {}) {
  return useMutation(
    (client, input) => client.warehouse.delete(input),
    options
  );
}
function useWarehouseUpsert(options = {}) {
  return useMutation(
    (client, input) => client.warehouse.upsert(input),
    options
  );
}
function useWarehouseTransaction(options = {}) {
  return useMutation(
    (client, input) => client.warehouse.transaction(input),
    options
  );
}

// src/composables/useResilience.ts
function useQuotaRun(options = {}) {
  return useMutation(
    (client, input) => client.resilience.quotas.run(input),
    options
  );
}
function useQuotaCheck(options = {}) {
  return useMutation(
    (client, input) => client.resilience.quotas.check(input),
    options
  );
}
function useQuotaStatus(statusOptions, queryOptions = {}) {
  return useQuery(
    ["quota-status", statusOptions.tag, statusOptions.identifier],
    (client) => client.resilience.quotas.status(statusOptions),
    queryOptions
  );
}
function useQuotaSubscription(subscribeOptions, hookOptions = {}) {
  return useSubscription(
    (client, opts, callback) => client.resilience.quotas.subscribe(opts, callback),
    subscribeOptions,
    hookOptions
  );
}
function useFallbackRun(options = {}) {
  return useMutation(
    (client, input) => client.resilience.fallbacks.run(input),
    options
  );
}
function useHealthStatus(healthOptions, queryOptions = {}) {
  return useQuery(
    ["health-status", healthOptions.tag],
    (client) => client.resilience.health.status(healthOptions),
    queryOptions
  );
}
function useHealthSubscription(subscribeOptions, hookOptions = {}) {
  return useSubscription(
    (client, opts, callback) => client.resilience.health.subscribe(opts, callback),
    subscribeOptions,
    hookOptions
  );
}

// src/composables/useNotifications.ts
function usePushNotification(options = {}) {
  return useMutation(
    (client, input) => client.notifications.push(input),
    options
  );
}
function useEmailNotification(options = {}) {
  return useMutation(
    (client, input) => client.notifications.email(input),
    options
  );
}
function useSmsNotification(options = {}) {
  return useMutation(
    (client, input) => client.notifications.sms(input),
    options
  );
}
function useCallbackNotification(options = {}) {
  return useMutation(
    (client, input) => client.notifications.callback(input),
    options
  );
}
function useMultiChannelNotification(options = {}) {
  return useMutation(
    (client, input) => client.notifications.multiChannel(input),
    options
  );
}

// src/index.ts
import { Ductape as Ductape2 } from "@ductape/client";
export {
  DUCTAPE_INJECTION_KEY,
  Ductape2 as Ductape,
  createDuctape,
  useActionRun,
  useActions,
  useAgentRun,
  useAgentSignal,
  useAgentStatus,
  useAgentStream,
  useBroker,
  useBrokerPublish,
  useBrokerSubscription,
  useCacheDelete,
  useCacheDeleteMany,
  useCacheExists,
  useCacheGet,
  useCacheGetMany,
  useCacheSet,
  useCacheSetMany,
  useCallbackNotification,
  useCreateNode,
  useCreateRelationship,
  useDatabase,
  useDatabaseDelete,
  useDatabaseInsert,
  useDatabaseQuery,
  useDatabaseSubscription,
  useDatabaseUpdate,
  useDeleteNode,
  useDeleteRelationship,
  useDownload,
  useDuctape,
  useEmailNotification,
  useFallbackRun,
  useGraph,
  useGraphSubscription,
  useHealthStatus,
  useHealthSubscription,
  useListFiles,
  useMultiChannelNotification,
  useMutation,
  usePushNotification,
  useQuery,
  useQueryNodes,
  useQueryRelationships,
  useQuotaCheck,
  useQuotaRun,
  useQuotaStatus,
  useQuotaSubscription,
  useSessionAutoRefresh,
  useSessionList,
  useSessionRefresh,
  useSessionRevoke,
  useSessionRevokeAll,
  useSessionStart,
  useSessionVerify,
  useShortestPath,
  useSignedUrl,
  useSmsNotification,
  useStorageDelete,
  useSubscription,
  useTraverse,
  useUpdateNode,
  useUpload,
  useVector,
  useVectorDelete,
  useVectorFetch,
  useVectorNamespaces,
  useVectorQuery,
  useVectorSearch,
  useVectorStats,
  useVectorUpsert,
  useWarehouseDelete,
  useWarehouseInsert,
  useWarehouseQuery,
  useWarehouseSelect,
  useWarehouseTransaction,
  useWarehouseUpdate,
  useWarehouseUpsert,
  useWorkflowCancel,
  useWorkflowExecute,
  useWorkflowSignal,
  useWorkflowStatus,
  useWorkflowSubscription
};
