/**
 * Vector database composables
 */

import { ref, type Ref } from 'vue';
import { useDuctape } from './useDuctape';
import { useMutation, type MutationOptions, type MutationReturn } from './useMutation';
import type { IUpsertVectorsResult, IQueryVectorsResult, IMetadataFilter } from '@ductape/client';

// ============================================
// TYPES
// ============================================

export interface VectorConnectionState {
  isConnected: boolean;
  vector: string | null;
  isConnecting: boolean;
  error: Error | null;
}

export interface UseVectorReturn {
  connectionState: Ref<VectorConnectionState>;
  connect: (vector: string) => Promise<void>;
  disconnect: () => Promise<void>;
}

export interface VectorQueryInput {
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

export interface VectorSearchInput {
  text: string;
  topK?: number;
  filter?: IMetadataFilter;
  namespace?: string;
  includeMetadata?: boolean;
  product?: string;
  env?: string;
}

export interface VectorUpsertInput {
  vectors: Array<{
    id: string;
    values: number[];
    metadata?: Record<string, unknown>;
  }>;
  namespace?: string;
  product?: string;
  env?: string;
}

export interface VectorDeleteInput {
  ids?: string[];
  filter?: IMetadataFilter;
  deleteAll?: boolean;
  namespace?: string;
  product?: string;
  env?: string;
}

export interface VectorFetchInput {
  ids: string[];
  namespace?: string;
  product?: string;
  env?: string;
}

export interface VectorFetchResult {
  vectors: Array<{
    id: string;
    values: number[];
    metadata?: Record<string, unknown>;
  }>;
}

export interface VectorStatsResult {
  totalVectors: number;
  dimensions: number;
  namespaces: string[];
  indexFullness?: number;
}

// ============================================
// COMPOSABLES
// ============================================

/**
 * Vector connection composable
 */
export function useVector(): UseVectorReturn {
  const { client, isReady } = useDuctape();

  const connectionState = ref<VectorConnectionState>({
    isConnected: false,
    vector: null,
    isConnecting: false,
    error: null,
  });

  const connect = async (vector: string) => {
    if (!isReady) {
      throw new Error('Ductape client not ready');
    }

    connectionState.value = {
      ...connectionState.value,
      isConnecting: true,
      error: null,
    };

    try {
      await client.vectors.connect({ vector });
      connectionState.value = {
        isConnected: true,
        vector,
        isConnecting: false,
        error: null,
      };
    } catch (err) {
      connectionState.value = {
        isConnected: false,
        vector: null,
        isConnecting: false,
        error: err instanceof Error ? err : new Error(String(err)),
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
 * Vector query composable
 */
export function useVectorQuery(
  options: MutationOptions<IQueryVectorsResult, VectorQueryInput> = {}
): MutationReturn<IQueryVectorsResult, VectorQueryInput> {
  return useMutation(
    (client, input) => client.vectors.query(input),
    options
  );
}

/**
 * Vector search composable
 */
export function useVectorSearch(
  options: MutationOptions<IQueryVectorsResult, VectorSearchInput> = {}
): MutationReturn<IQueryVectorsResult, VectorSearchInput> {
  return useMutation(
    (client, input) => client.vectors.search(input),
    options
  );
}

/**
 * Vector upsert composable
 */
export function useVectorUpsert(
  options: MutationOptions<IUpsertVectorsResult, VectorUpsertInput> = {}
): MutationReturn<IUpsertVectorsResult, VectorUpsertInput> {
  return useMutation(
    (client, input) => client.vectors.upsert(input),
    options
  );
}

/**
 * Vector delete composable
 */
export function useVectorDelete(
  options: MutationOptions<{ deletedCount: number }, VectorDeleteInput> = {}
): MutationReturn<{ deletedCount: number }, VectorDeleteInput> {
  return useMutation(
    (client, input) => client.vectors.delete(input),
    options
  );
}

/**
 * Vector fetch composable
 */
export function useVectorFetch(
  options: MutationOptions<VectorFetchResult, VectorFetchInput> = {}
): MutationReturn<VectorFetchResult, VectorFetchInput> {
  return useMutation(
    (client, input) => client.vectors.fetch(input),
    options
  );
}

/**
 * Vector stats composable
 */
export function useVectorStats(
  options: MutationOptions<VectorStatsResult, void> = {}
): MutationReturn<VectorStatsResult, void> {
  return useMutation(
    (client) => client.vectors.getStats(),
    options
  );
}

/**
 * Vector namespaces composable
 */
export function useVectorNamespaces(
  options: MutationOptions<string[], void> = {}
): MutationReturn<string[], void> {
  return useMutation(
    (client) => client.vectors.listNamespaces(),
    options
  );
}
