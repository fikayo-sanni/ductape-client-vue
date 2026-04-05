/**
 * Message broker composables
 */

import { ref, type Ref } from 'vue';
import { useDuctape } from './useDuctape';
import { useMutation, type MutationOptions, type MutationReturn } from './useMutation';
import { useSubscription, type SubscriptionOptions, type SubscriptionReturn } from './useSubscription';
import type { IPublishResult } from '@ductape/client';

// ============================================
// TYPES
// ============================================

export interface BrokerConnectionState {
  isConnected: boolean;
  broker: string | null;
  isConnecting: boolean;
  error: Error | null;
}

export interface UseBrokerReturn {
  connectionState: Ref<BrokerConnectionState>;
  connect: (broker: string) => Promise<void>;
  disconnect: () => Promise<void>;
}

export interface BrokerPublishInput {
  topic: string;
  message: unknown;
  headers?: Record<string, string>;
  key?: string;
  delay?: number;
  product?: string;
  env?: string;
}

export interface BrokerSubscribeOptions {
  topic: string;
  group?: string;
  product?: string;
  env?: string;
}

export interface BrokerMessage {
  topic: string;
  message: unknown;
  headers?: Record<string, string>;
  key?: string;
  timestamp: string;
  offset?: number;
  partition?: number;
}

// ============================================
// COMPOSABLES
// ============================================

/**
 * Broker connection composable
 */
export function useBroker(): UseBrokerReturn {
  const { client, isReady } = useDuctape();

  const connectionState = ref<BrokerConnectionState>({
    isConnected: false,
    broker: null,
    isConnecting: false,
    error: null,
  });

  const connect = async (broker: string) => {
    if (!isReady) {
      throw new Error('Ductape client not ready');
    }

    connectionState.value = {
      ...connectionState.value,
      isConnecting: true,
      error: null,
    };

    try {
      await client.brokers.connect({ broker });
      connectionState.value = {
        isConnected: true,
        broker,
        isConnecting: false,
        error: null,
      };
    } catch (err) {
      connectionState.value = {
        isConnected: false,
        broker: null,
        isConnecting: false,
        error: err instanceof Error ? err : new Error(String(err)),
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
 * Broker publish composable
 */
export function useBrokerPublish(
  options: MutationOptions<IPublishResult, BrokerPublishInput> = {}
): MutationReturn<IPublishResult, BrokerPublishInput> {
  return useMutation(
    (client, input) => client.brokers.publish(input),
    options
  );
}

/**
 * Broker subscription composable
 */
export function useBrokerSubscription(
  subscribeOptions: BrokerSubscribeOptions,
  options: SubscriptionOptions<BrokerMessage> = {}
): SubscriptionReturn<BrokerMessage> {
  return useSubscription<BrokerMessage, BrokerSubscribeOptions>(
    (client, opts, callback) => client.brokers.subscribe(opts, callback),
    subscribeOptions,
    options
  );
}
