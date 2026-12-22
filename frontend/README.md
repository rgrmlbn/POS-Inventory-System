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

For a production WebSocket connection, set the build-time `VITE_WS_URL` to the
backend endpoint (for example, `wss://<backend-host>/ws`). Set it in Vercel's
Production environment and redeploy. Local development can use
`ws://localhost:5173/ws`, which Vite proxies to the backend.
