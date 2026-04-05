/**
 * Cache composables
 */

import { useMutation, type MutationOptions, type MutationReturn } from './useMutation';
import { useQuery, type QueryOptions, type QueryReturn } from './useQuery';

// ============================================
// TYPES
// ============================================

export interface CacheGetInput {
  key: string;
  cache?: string;
  product?: string;
  env?: string;
}

export interface CacheGetResult {
  exists: boolean;
  value?: unknown;
  ttl?: number;
}

export interface CacheSetInput {
  key: string;
  value: unknown;
  ttl?: number;
  cache?: string;
  product?: string;
  env?: string;
}

export interface CacheDeleteInput {
  key: string;
  cache?: string;
  product?: string;
  env?: string;
}

export interface CacheExistsInput {
  key: string;
  cache?: string;
  product?: string;
  env?: string;
}

export interface CacheGetManyInput {
  keys: string[];
  cache?: string;
  product?: string;
  env?: string;
}

export interface CacheSetManyInput {
  entries: Array<{ key: string; value: unknown; ttl?: number }>;
  cache?: string;
  product?: string;
  env?: string;
}

export interface CacheDeleteManyInput {
  keys: string[];
  cache?: string;
  product?: string;
  env?: string;
}

// ============================================
// COMPOSABLES
// ============================================

/**
 * Cache get composable (query-style)
 */
export function useCacheGet(
  cacheKey: string,
  getOptions: CacheGetInput,
  options: QueryOptions<CacheGetResult> = {}
): QueryReturn<CacheGetResult> {
  return useQuery(
    ['cache', cacheKey, getOptions.key],
    async (client) => {
      return client.cache.get(getOptions);
    },
    options
  );
}

/**
 * Cache set composable
 */
export function useCacheSet(
  options: MutationOptions<void, CacheSetInput> = {}
): MutationReturn<void, CacheSetInput> {
  return useMutation(
    (client, input) => client.cache.set(input),
    options
  );
}

/**
 * Cache delete composable
 */
export function useCacheDelete(
  options: MutationOptions<boolean, CacheDeleteInput> = {}
): MutationReturn<boolean, CacheDeleteInput> {
  return useMutation(
    (client, input) => client.cache.delete(input),
    options
  );
}

/**
 * Cache exists composable
 */
export function useCacheExists(
  options: MutationOptions<boolean, CacheExistsInput> = {}
): MutationReturn<boolean, CacheExistsInput> {
  return useMutation(
    (client, input) => client.cache.exists(input),
    options
  );
}

/**
 * Cache get many composable
 */
export function useCacheGetMany(
  options: MutationOptions<Record<string, unknown | null>, CacheGetManyInput> = {}
): MutationReturn<Record<string, unknown | null>, CacheGetManyInput> {
  return useMutation(
    (client, input) => client.cache.getMany(input),
    options
  );
}

/**
 * Cache set many composable
 */
export function useCacheSetMany(
  options: MutationOptions<void, CacheSetManyInput> = {}
): MutationReturn<void, CacheSetManyInput> {
  return useMutation(
    (client, input) => client.cache.setMany(input),
    options
  );
}

/**
 * Cache delete many composable
 */
export function useCacheDeleteMany(
  options: MutationOptions<number, CacheDeleteManyInput> = {}
): MutationReturn<number, CacheDeleteManyInput> {
  return useMutation(
    (client, input) => client.cache.deleteMany(input),
    options
  );
}
