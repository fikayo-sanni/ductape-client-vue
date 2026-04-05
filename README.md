# @ductape/vue

Vue composables for Ductape: `useActionRun`, `useDatabaseQuery`, `useBrokerPublish`, `useMutation`, and more.

## Installation

```bash
npm install @ductape/vue @ductape/client vue
```

## Usage

Install the Ductape plugin and use the composables. When using a **publishable key**:

1. **Include `session` in request params.** Every composable that triggers a Ductape request (e.g. `useActionRun`, `useDatabaseQuery`, `useMutation`, `useBrokerPublish`) must receive a **session** in the options/payload. The session token must be issued by your backend (e.g. after user login). The proxy rejects requests without a valid `session`.

   ```vue
   <script setup>
   const sessionToken = useSessionFromYourBackend(); // your auth state

   const { mutate: runAction } = useActionRun();
   runAction({
     app: 'ductape:paystack',
     action: 'list_countries',
     input: { 'headers:Authorization': `Bearer ${key}` },
     session: sessionToken, // required when using publishable key
   });

   const { data } = useDatabaseQuery(
     ['orders'],
     {
       table: 'orders',
       database: 'mongo-db',
       limit: 10,
       session: sessionToken,
     },
     { enabled: computed(() => !!sessionToken.value) }
   );
   </script>
   ```

2. **Session APIs are backend-only.** When the client is configured with a publishable key, session-related composables (e.g. starting, verifying, refreshing sessions) are not available from the client and will throw. Sessions must be managed only on your backend; the frontend only passes the token in the `session` field of each request.

## Documentation

See the main Ductape documentation for the full security model (publishable key, session required in params, and backend-only session management).
