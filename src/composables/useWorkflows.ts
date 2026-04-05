/**
 * Workflow composables
 */

import { useMutation, type MutationOptions, type MutationReturn } from './useMutation';
import { useQuery, type QueryOptions, type QueryReturn } from './useQuery';
import { useSubscription, type SubscriptionOptions, type SubscriptionReturn } from './useSubscription';
import type { IWorkflowExecutionResult } from '@ductape/client';

// ============================================
// TYPES
// ============================================

export interface WorkflowExecuteInput {
  workflow: string;
  input?: Record<string, unknown>;
  product?: string;
  env?: string;
}

export interface WorkflowStatus {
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

export interface WorkflowStatusInput {
  workflow: string;
  executionId: string;
  product?: string;
  env?: string;
}

export interface WorkflowSubscriptionOptions {
  workflow: string;
  executionId: string;
  product?: string;
  env?: string;
}

export interface WorkflowStatusEvent {
  executionId: string;
  workflow: string;
  status: 'running' | 'completed' | 'failed' | 'cancelled' | 'paused';
  currentStep?: string;
  output?: unknown;
  error?: string;
}

export interface WorkflowSignalInput {
  workflow: string;
  executionId: string;
  signal: string;
  data?: unknown;
  product?: string;
  env?: string;
}

export interface WorkflowCancelInput {
  workflow: string;
  executionId: string;
  reason?: string;
  product?: string;
  env?: string;
}

// ============================================
// COMPOSABLES
// ============================================

/**
 * Execute workflow composable
 */
export function useWorkflowExecute(
  options: MutationOptions<IWorkflowExecutionResult, WorkflowExecuteInput> = {}
): MutationReturn<IWorkflowExecutionResult, WorkflowExecuteInput> {
  return useMutation(
    (client, input) => client.workflows.execute(input),
    options
  );
}

/**
 * Workflow status composable
 */
export function useWorkflowStatus(
  statusOptions: WorkflowStatusInput,
  options: QueryOptions<WorkflowStatus> = {}
): QueryReturn<WorkflowStatus> {
  return useQuery(
    ['workflow-status', statusOptions.workflow, statusOptions.executionId],
    (client) => client.workflows.status(statusOptions) as Promise<WorkflowStatus>,
    options
  );
}

/**
 * Workflow subscription composable
 */
export function useWorkflowSubscription(
  subscribeOptions: WorkflowSubscriptionOptions,
  options: SubscriptionOptions<WorkflowStatusEvent> = {}
): SubscriptionReturn<WorkflowStatusEvent> {
  return useSubscription<WorkflowStatusEvent, WorkflowSubscriptionOptions>(
    (client, opts, callback) => client.workflows.subscribe(opts, callback),
    subscribeOptions,
    options
  );
}

/**
 * Workflow signal composable
 */
export function useWorkflowSignal(
  options: MutationOptions<void, WorkflowSignalInput> = {}
): MutationReturn<void, WorkflowSignalInput> {
  return useMutation(
    (client, input) => client.workflows.signal(input),
    options
  );
}

/**
 * Workflow cancel composable
 */
export function useWorkflowCancel(
  options: MutationOptions<void, WorkflowCancelInput> = {}
): MutationReturn<void, WorkflowCancelInput> {
  return useMutation(
    (client, input) => client.workflows.cancel(input),
    options
  );
}
