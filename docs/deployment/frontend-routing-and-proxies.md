# Frontend API routing and proxies

This guide explains how a frontend request such as `/api/v1/users` reaches the backend in local development and in the two hosting setups configured in this repository.

## Why the service uses a short URL

In a frontend service, a call can look like this:

```ts
axios.get<User[]>("/api/v1/users");
```

The URL starts with `/`, but it does not name a host or port. The browser sends it to the same host that served the frontend. The hosting server then decides whether to handle the request itself or forward it to the backend.

## Local development with Vite

The Vite development server has this proxy rule in [`vite.config.ts`](../../frontend/vite.config.ts):

```ts
server: {
  proxy: {
    "/api/": "http://localhost:8080",
  },
}
```

If the frontend is open at `http://localhost:5173`, the flow is:

```text
Browser requests localhost:5173/api/v1/users
        ↓
Vite forwards it to localhost:8080/api/v1/users
        ↓
Backend responds through Vite to the browser
```

The browser sends the request to Vite first. Vite makes the backend request and passes the response back. This avoids putting the backend address in every frontend service.

## Docker with Nginx

The [Dockerfile](../../frontend/Dockerfile) builds the frontend and runs Nginx to serve it. It copies [`nginx.conf`](../../frontend/nginx.conf) into the image.

Nginx forwards `/api/` requests to `backend:8080`, the backend service on the Docker network. It also forwards `/ws` requests and enables the WebSocket upgrade. The `/` rule serves the React app and falls back to `index.html` for frontend routes such as `/products`.

The `docker-compose.dev.yml` file by itself starts MySQL and Redis only, so it does not start Nginx. Nginx is used when the frontend service from `docker-compose.yml` is started.

## Vercel

[`vercel.json`](../../frontend/vercel.json) has two rewrite rules:

- `/api/...` is sent to the backend deployed on Railway.
- Other paths are sent to `/index.html`, so React Router can display pages like `/dashboard` after a direct visit or refresh.

The frontend's WebSocket code connects directly to Railway when the site is on Vercel; the Vercel rewrite file does not contain a WebSocket rule.

## What happens without a proxy or rewrite?

If the service still requests `/api/v1/users` but its hosting setup has no matching forwarding rule, the request reaches the frontend host and does not reach the backend. It may get a 404 or receive the frontend HTML instead of API data.

You can put the full backend URL in a service, for example `http://localhost:8080/api/v1/users`, but then that service is tied to that address. The backend must also allow the frontend's origin through CORS. In production, `localhost` means the visitor's own computer, so the URL must change to the deployed backend address.
