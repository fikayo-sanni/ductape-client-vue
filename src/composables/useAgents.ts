/**
 * Agent composables
 */

import { ref, type Ref } from 'vue';
import { useDuctape } from './useDuctape';
import { useMutation, type MutationOptions, type MutationReturn } from './useMutation';
import { useQuery, type QueryOptions, type QueryReturn } from './useQuery';
import type { IAgentExecutionResult, IAgentState } from '@ductape/client';

// ============================================
// TYPES
// ============================================

export interface AgentRunInput {
  /** Agent tag */
  agent: string;
  input?: Record<string, unknown>;
  sessionId?: string;
  product?: string;
  env?: string;
}

export interface AgentStatusInput {
  /** Agent tag */
  agent: string;
  executionId: string;
  product?: string;
  env?: string;
}

export interface AgentSignalInput {
  /** Agent tag */
  agent: string;
  executionId: string;
  signal: string;
  data?: unknown;
  product?: string;
  env?: string;
}

export interface AgentStreamEvent {
  type: 'token' | 'tool_call' | 'tool_result' | 'complete' | 'error' | 'agent_complete' | 'thinking_start' | 'thinking_delta' | 'thinking_end' | 'message_delta';
  data: unknown;
  result?: IAgentExecutionResult;
}

export interface AgentStreamOptions {
  onEvent?: (event: AgentStreamEvent) => void;
  onComplete?: (result: IAgentExecutionResult) => void;
  onError?: (error: Error) => void;
}

export interface AgentStreamReturn {
  events: Ref<AgentStreamEvent[]>;
  isStreaming: Ref<boolean>;
  result: Ref<IAgentExecutionResult | null>;
  error: Ref<Error | null>;
  stream: (input: AgentRunInput) => Promise<void>;
  cancel: () => void;
}

// ============================================
// COMPOSABLES
// ============================================

/**
 * Agent run composable
 */
export function useAgentRun(
  options: MutationOptions<IAgentExecutionResult, AgentRunInput> = {}
): MutationReturn<IAgentExecutionResult, AgentRunInput> {
  return useMutation(
    (client, input) => client.agents.run({
      tag: input.agent,
      input: input.input,
      sessionId: input.sessionId,
      product: input.product,
      env: input.env,
    }),
    options
  );
}

/**
 * Agent status composable
 */
export function useAgentStatus(
  statusOptions: AgentStatusInput,
  options: QueryOptions<IAgentState> = {}
): QueryReturn<IAgentState> {
  return useQuery(
    ['agent-status', statusOptions.agent, statusOptions.executionId],
    (client) => client.agents.status({
      tag: statusOptions.agent,
      executionId: statusOptions.executionId,
      product: statusOptions.product,
      env: statusOptions.env,
    }),
    options
  );
}

/**
 * Agent signal composable
 */
export function useAgentSignal(
  options: MutationOptions<void, AgentSignalInput> = {}
): MutationReturn<void, AgentSignalInput> {
  return useMutation(
    (client, input) => client.agents.signal({
      tag: input.agent,
      executionId: input.executionId,
      signal: input.signal,
      data: input.data,
      product: input.product,
      env: input.env,
    }),
    options
  );
}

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
export function useAgentStream(options: AgentStreamOptions = {}): AgentStreamReturn {
  const { onEvent, onComplete, onError } = options;

  const { client, isReady } = useDuctape();

  const events = ref<AgentStreamEvent[]>([]);
  const isStreaming = ref(false);
  const result = ref<IAgentExecutionResult | null>(null);
  const error = ref<Error | null>(null);

  let abortController: AbortController | null = null;

  const stream = async (input: AgentRunInput) => {
    if (!isReady) {
      throw new Error('Ductape client not ready');
    }

    // Reset state
    events.value = [];
    result.value = null;
    error.value = null;
    isStreaming.value = true;

    abortController = new AbortController();

    try {
      const generator = client.agents.stream({
        tag: input.agent,
        input: input.input,
        sessionId: input.sessionId,
      });

      for await (const event of generator) {
        if (abortController.signal.aborted) break;

        const streamEvent: AgentStreamEvent = {
          type: event.type,
          data: event.data,
        };

        events.value.push(streamEvent);
        onEvent?.(streamEvent);

        if (event.type === 'complete' || event.type === 'agent_complete') {
          const eventData = event.data as IAgentExecutionResult | undefined;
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
    cancel,
  };
}
