# Frontend

The frontend is a React application built with Vite and TypeScript.

## Development

```sh
npm install
npm run dev
```

## Validation and production build

```sh
npm run typecheck
npm run lint
npm run build
```

The backend provides the notification WebSocket URL at
`/api/v1/notifications/websocket-config`. Set the backend's runtime
`WEBSOCKET_PUBLIC_URL` environment variable to its public WebSocket endpoint in
production, such as `wss://<backend-host>/ws`.
