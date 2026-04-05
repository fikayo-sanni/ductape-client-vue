/**
 * Graph database composables
 */

import { ref, type Ref } from 'vue';
import { useDuctape } from './useDuctape';
import { useMutation, type MutationOptions, type MutationReturn } from './useMutation';
import { useSubscription, type SubscriptionOptions, type SubscriptionReturn } from './useSubscription';
import type {
  IFindNodesResult,
  IUpdateNodeResult,
  IDeleteNodeResult,
  ICreateRelationshipResult,
  IFindRelationshipsResult,
  ITraverseResult,
  IShortestPathResult,
} from '@ductape/client';

// ============================================
// TYPES
// ============================================

export interface GraphConnectionState {
  isConnected: boolean;
  graph: string | null;
  isConnecting: boolean;
  error: Error | null;
}

export interface UseGraphReturn {
  connectionState: Ref<GraphConnectionState>;
  connect: (graph: string) => Promise<void>;
  disconnect: () => Promise<void>;
}

export interface CreateNodeInput {
  label: string;
  properties: Record<string, unknown>;
  product?: string;
  env?: string;
}

export interface CreateNodeResult {
  id: string | number;
  label: string;
  properties: Record<string, unknown>;
}

export interface UpdateNodeInput {
  label: string;
  id: string | number;
  properties: Record<string, unknown>;
  product?: string;
  env?: string;
}

export interface DeleteNodeInput {
  label: string;
  id: string | number;
  detach?: boolean;
  product?: string;
  env?: string;
}

export interface QueryNodesInput {
  label: string;
  where?: Record<string, unknown>;
  orderBy?: { property: string; direction: 'ASC' | 'DESC' }[];
  limit?: number;
  skip?: number;
  product?: string;
  env?: string;
}

export interface CreateRelationshipInput {
  type: string;
  from: { label: string; id: string | number };
  to: { label: string; id: string | number };
  properties?: Record<string, unknown>;
  product?: string;
  env?: string;
}

export interface DeleteRelationshipInput {
  type: string;
  id: string | number;
  product?: string;
  env?: string;
}

export interface QueryRelationshipsInput {
  type?: string;
  from?: { label: string; id: string | number };
  to?: { label: string; id: string | number };
  where?: Record<string, unknown>;
  limit?: number;
  product?: string;
  env?: string;
}

export interface TraverseInput {
  startNode: { label: string; id: string | number };
  relationship?: string | string[];
  direction?: 'outgoing' | 'incoming' | 'both';
  depth?: number;
  nodeFilter?: Record<string, unknown>;
  limit?: number;
  product?: string;
  env?: string;
}

export interface ShortestPathInput {
  from: { label: string; id: string | number };
  to: { label: string; id: string | number };
  relationship?: string | string[];
  maxDepth?: number;
  weightProperty?: string;
  product?: string;
  env?: string;
}

export interface GraphSubscriptionOptions {
  label: string;
  where?: Record<string, unknown>;
  product?: string;
  env?: string;
}

export interface GraphChangeEvent {
  type: 'node_created' | 'node_updated' | 'node_deleted' | 'relationship_created' | 'relationship_deleted';
  label?: string;
  relationshipType?: string;
  id: string | number;
  properties?: Record<string, unknown>;
}

// ============================================
// COMPOSABLES
// ============================================

/**
 * Graph connection composable
 */
export function useGraph(): UseGraphReturn {
  const { client, isReady } = useDuctape();

  const connectionState = ref<GraphConnectionState>({
    isConnected: false,
    graph: null,
    isConnecting: false,
    error: null,
  });

  const connect = async (graph: string) => {
    if (!isReady) {
      throw new Error('Ductape client not ready');
    }

    connectionState.value = {
      ...connectionState.value,
      isConnecting: true,
      error: null,
    };

    try {
      await client.graphs.connect({ graph });
      connectionState.value = {
        isConnected: true,
        graph,
        isConnecting: false,
        error: null,
      };
    } catch (err) {
      connectionState.value = {
        isConnected: false,
        graph: null,
        isConnecting: false,
        error: err instanceof Error ? err : new Error(String(err)),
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
      error: null,
    };
  };

  return {
    connectionState,
    connect,
    disconnect,
  };
}

/**
 * Create node composable
 */
export function useCreateNode(
  options: MutationOptions<CreateNodeResult, CreateNodeInput> = {}
): MutationReturn<CreateNodeResult, CreateNodeInput> {
  return useMutation(
    (client, input) => client.graphs.createNode(input),
    options
  );
}

/**
 * Update node composable
 */
export function useUpdateNode(
  options: MutationOptions<IUpdateNodeResult, UpdateNodeInput> = {}
): MutationReturn<IUpdateNodeResult, UpdateNodeInput> {
  return useMutation(
    (client, input) => client.graphs.updateNode(input),
    options
  );
}

/**
 * Delete node composable
 */
export function useDeleteNode(
  options: MutationOptions<IDeleteNodeResult, DeleteNodeInput> = {}
): MutationReturn<IDeleteNodeResult, DeleteNodeInput> {
  return useMutation(
    (client, input) => client.graphs.deleteNode(input),
    options
  );
}

/**
 * Query nodes composable
 */
export function useQueryNodes(
  options: MutationOptions<IFindNodesResult, QueryNodesInput> = {}
): MutationReturn<IFindNodesResult, QueryNodesInput> {
  return useMutation(
    (client, input) => client.graphs.queryNodes(input),
    options
  );
}

/**
 * Create relationship composable
 */
export function useCreateRelationship(
  options: MutationOptions<ICreateRelationshipResult, CreateRelationshipInput> = {}
): MutationReturn<ICreateRelationshipResult, CreateRelationshipInput> {
  return useMutation(
    (client, input) => client.graphs.createRelationship(input),
    options
  );
}

/**
 * Delete relationship composable
 */
export function useDeleteRelationship(
  options: MutationOptions<void, DeleteRelationshipInput> = {}
): MutationReturn<void, DeleteRelationshipInput> {
  return useMutation(
    (client, input) => client.graphs.deleteRelationship(input),
    options
  );
}

/**
 * Query relationships composable
 */
export function useQueryRelationships(
  options: MutationOptions<IFindRelationshipsResult, QueryRelationshipsInput> = {}
): MutationReturn<IFindRelationshipsResult, QueryRelationshipsInput> {
  return useMutation(
    (client, input) => client.graphs.queryRelationships(input),
    options
  );
}

/**
 * Traverse graph composable
 */
export function useTraverse(
  options: MutationOptions<ITraverseResult, TraverseInput> = {}
): MutationReturn<ITraverseResult, TraverseInput> {
  return useMutation(
    (client, input) => client.graphs.traverse(input),
    options
  );
}

/**
 * Shortest path composable
 */
export function useShortestPath(
  options: MutationOptions<IShortestPathResult, ShortestPathInput> = {}
): MutationReturn<IShortestPathResult, ShortestPathInput> {
  return useMutation(
    (client, input) => client.graphs.shortestPath(input),
    options
  );
}

/**
 * Graph subscription composable
 */
export function useGraphSubscription(
  subscribeOptions: GraphSubscriptionOptions,
  options: SubscriptionOptions<GraphChangeEvent> = {}
): SubscriptionReturn<GraphChangeEvent> {
  return useSubscription<GraphChangeEvent, GraphSubscriptionOptions>(
    (client, opts, callback) => client.graphs.subscribe(opts, callback),
    subscribeOptions,
    options
  );
}
