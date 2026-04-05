/**
 * Notifications composables
 */

import { useMutation, type MutationOptions, type MutationReturn } from './useMutation';
import type {
  IPushOptions,
  IEmailOptions,
  ISmsOptions,
  ICallbackOptions,
  INotificationResult,
  IPushNotificationInput,
  IEmailNotificationInput,
  ISmsNotificationInput,
  ICallbackNotificationInput,
} from '@ductape/client';

// ============================================
// TYPES
// ============================================

/**
 * Push notification input
 */
export interface PushNotificationInput extends Omit<IPushOptions, 'product' | 'env'> {
  product?: string;
  env?: string;
}

/**
 * Email notification input
 */
export interface EmailNotificationInput extends Omit<IEmailOptions, 'product' | 'env'> {
  product?: string;
  env?: string;
}

/**
 * SMS notification input
 */
export interface SmsNotificationInput extends Omit<ISmsOptions, 'product' | 'env'> {
  product?: string;
  env?: string;
}

/**
 * Callback notification input
 */
export interface CallbackNotificationInput extends Omit<ICallbackOptions, 'product' | 'env'> {
  product?: string;
  env?: string;
}

/**
 * Multi-channel notification input
 */
export interface MultiChannelNotificationInput {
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

// ============================================
// COMPOSABLES
// ============================================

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
export function usePushNotification(
  options: MutationOptions<INotificationResult, PushNotificationInput> = {}
): MutationReturn<INotificationResult, PushNotificationInput> {
  return useMutation(
    (client, input) => client.notifications.push(input as IPushOptions),
    options
  );
}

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
export function useEmailNotification(
  options: MutationOptions<INotificationResult, EmailNotificationInput> = {}
): MutationReturn<INotificationResult, EmailNotificationInput> {
  return useMutation(
    (client, input) => client.notifications.email(input as IEmailOptions),
    options
  );
}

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
export function useSmsNotification(
  options: MutationOptions<INotificationResult, SmsNotificationInput> = {}
): MutationReturn<INotificationResult, SmsNotificationInput> {
  return useMutation(
    (client, input) => client.notifications.sms(input as ISmsOptions),
    options
  );
}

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
export function useCallbackNotification(
  options: MutationOptions<INotificationResult, CallbackNotificationInput> = {}
): MutationReturn<INotificationResult, CallbackNotificationInput> {
  return useMutation(
    (client, input) => client.notifications.callback(input as ICallbackOptions),
    options
  );
}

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
export function useMultiChannelNotification(
  options: MutationOptions<Record<string, INotificationResult>, MultiChannelNotificationInput> = {}
): MutationReturn<Record<string, INotificationResult>, MultiChannelNotificationInput> {
  return useMutation(
    (client, input) => client.notifications.multiChannel(input),
    options
  );
}
