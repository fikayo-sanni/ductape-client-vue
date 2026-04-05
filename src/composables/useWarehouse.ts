/**
 * Warehouse (cross-database) composables
 */

import { useMutation, type MutationOptions, type MutationReturn } from './useMutation';
import type { IWarehouseQuery, IDataSource } from '@ductape/client';

// ============================================
// TYPES
// ============================================

export interface WarehouseQueryInput {
  query: IWarehouseQuery;
  product?: string;
  env?: string;
}

export interface WarehouseSelectInput {
  source: IDataSource;
  fields?: string[];
  where?: Record<string, unknown>;
  orderBy?: { field: string; direction: 'ASC' | 'DESC' }[];
  limit?: number;
  offset?: number;
  product?: string;
  env?: string;
}

export interface WarehouseInsertInput {
  source: IDataSource;
  data: Record<string, unknown> | Record<string, unknown>[];
  returning?: boolean;
  product?: string;
  env?: string;
}

export interface WarehouseUpdateInput {
  source: IDataSource;
  data: Record<string, unknown>;
  where: Record<string, unknown>;
  returning?: boolean;
  product?: string;
  env?: string;
}

export interface WarehouseDeleteInput {
  source: IDataSource;
  where: Record<string, unknown>;
  returning?: boolean;
  product?: string;
  env?: string;
}

export interface WarehouseUpsertInput {
  source: IDataSource;
  data: Record<string, unknown>;
  returning?: boolean;
  product?: string;
  env?: string;
}

export interface WarehouseTransactionInput {
  operations: Omit<IWarehouseQuery, 'transaction'>[];
  product?: string;
  env?: string;
}

export interface WarehouseResult<T = Record<string, unknown>> {
  data: T[];
  count?: number;
  meta?: {
    duration: number;
    sources: string[];
    joinStrategy?: string;
  };
}

// ============================================
// COMPOSABLES
// ============================================

/**
 * Warehouse query composable
 */
export function useWarehouseQuery<T = Record<string, unknown>>(
  options: MutationOptions<WarehouseResult<T>, WarehouseQueryInput> = {}
): MutationReturn<WarehouseResult<T>, WarehouseQueryInput> {
  return useMutation(
    (client, input) => client.warehouse.query<T>(input),
    options
  );
}

/**
 * Warehouse select composable
 */
export function useWarehouseSelect<T = Record<string, unknown>>(
  options: MutationOptions<WarehouseResult<T>, WarehouseSelectInput> = {}
): MutationReturn<WarehouseResult<T>, WarehouseSelectInput> {
  return useMutation(
    (client, input) => client.warehouse.select<T>(input),
    options
  );
}

/**
 * Warehouse insert composable
 */
export function useWarehouseInsert<T = Record<string, unknown>>(
  options: MutationOptions<WarehouseResult<T>, WarehouseInsertInput> = {}
): MutationReturn<WarehouseResult<T>, WarehouseInsertInput> {
  return useMutation(
    (client, input) => client.warehouse.insert<T>(input),
    options
  );
}

/**
 * Warehouse update composable
 */
export function useWarehouseUpdate<T = Record<string, unknown>>(
  options: MutationOptions<WarehouseResult<T>, WarehouseUpdateInput> = {}
): MutationReturn<WarehouseResult<T>, WarehouseUpdateInput> {
  return useMutation(
    (client, input) => client.warehouse.update<T>(input),
    options
  );
}

/**
 * Warehouse delete composable
 */
export function useWarehouseDelete<T = Record<string, unknown>>(
  options: MutationOptions<WarehouseResult<T>, WarehouseDeleteInput> = {}
): MutationReturn<WarehouseResult<T>, WarehouseDeleteInput> {
  return useMutation(
    (client, input) => client.warehouse.delete<T>(input),
    options
  );
}

/**
 * Warehouse upsert composable
 */
export function useWarehouseUpsert<T = Record<string, unknown>>(
  options: MutationOptions<WarehouseResult<T>, WarehouseUpsertInput> = {}
): MutationReturn<WarehouseResult<T>, WarehouseUpsertInput> {
  return useMutation(
    (client, input) => client.warehouse.upsert<T>(input),
    options
  );
}

/**
 * Warehouse transaction composable
 */
export function useWarehouseTransaction<T = Record<string, unknown>>(
  options: MutationOptions<WarehouseResult<T>, WarehouseTransactionInput> = {}
): MutationReturn<WarehouseResult<T>, WarehouseTransactionInput> {
  return useMutation(
    (client, input) => client.warehouse.transaction<T>(input),
    options
  );
}
