# Production Deployment Guide

This project includes a React + Vite frontend and a Node.js + Express backend with MySQL and WebSockets. It provides Dockerfiles and a docker-compose stack for production.

## Prerequisites
- Docker and Docker Compose
- A MySQL 8 instance (or use the compose service)
- Domain names (frontend + backend or single domain with Nginx proxy)

## Environment variables
Use `.env.production` files or server secrets. See `.env.production.example` for a template. Important keys:
- Backend: DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, JWT_SECRET, FRONTEND_URL, CORS_ORIGIN, EMAIL_USER, EMAIL_PASSWORD
- Frontend: VITE_API_BASE_URL (usually `/api` when proxying with Nginx), VITE_WS_URL (optional)

## Build locally
- Frontend: `(cd frontend && npm ci && npm run build)`. Output in `frontend/dist/`.
- Backend: `(cd backend && npm ci && npm run build)`.

## Docker
- Frontend: `Dockerfile.frontend` builds desde `frontend/` y sirve con Nginx usando `nginx.conf`.
- Backend: `backend/Dockerfile` builds the TS server and runs it as non-root.

## Compose
`docker-compose.yml` defines services:
- database (MySQL)
- backend (Node API on port 4000)
- frontend (Nginx serving SPA on port 80, proxying /api and /ws to backend)

Start stack:
- Create a `.env` file exporting required envs or export in shell.
- `docker compose up -d --build`

Health checks:
- Frontend: `http://your-host/health` -> `healthy`.
- Backend: `http://your-host/api/health` -> `{ status: 'ok', ... }` or container internal `http://backend:4000/api/health`.

## Notes
- WebSockets are proxied at `/ws` to the backend.
- CORS uses CORS_ORIGIN/FRONTEND_URL and includes localhost defaults.
- File uploads are stored in `backend/uploads` volume.

## SSL/TLS
Terminate TLS at your reverse proxy/load balancer, or extend Nginx container to use certs (e.g., with Let's Encrypt). Update `nginx.conf` accordingly if you serve HTTPS directly.

## Vercel (Frontend) + Render (Backend)

If your frontend is hosted on Vercel and backend on Render:

1) On Vercel, set environment variables (Project Settings → Environment Variables):

- VITE_API_BASE_URL = https://cavb-visa.onrender.com/api
- VITE_WS_URL = wss://cavb-visa.onrender.com/ws

2) On the backend (Render), set:

- CORS_ORIGIN = https://cavb-visa.vercel.app
- FRONTEND_URL = https://cavb-visa.vercel.app
- CLIENT_URL = https://cavb-visa.vercel.app

3) Health checks:

- Backend: https://cavb-visa.onrender.com/api/health

4) File uploads:

- Frontend will reach uploads via https://cavb-visa.onrender.com/uploads if not using the Nginx proxy.
