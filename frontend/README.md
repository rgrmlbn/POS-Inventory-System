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

## Production WebSocket configuration

Set the build-time environment variable `VITE_WS_URL` to the backend's full
WebSocket URL, such as `wss://<backend-host>/ws`. Leave it unset for local
development, where Vite proxies `/ws` to the local backend. The backend's
`FRONTEND_URL` must match the deployed frontend origin for Spring to accept the
WebSocket handshake.
