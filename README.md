# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies (frontend and backend):
   - Frontend: `npm install`
   - Backend: `cd backend && npm install`
2. Configure backend environment:
   - Copy `backend/.env.example` to `backend/.env` and set DB and JWT values.
   - Create MySQL database and run `database/schema.sql`.
3. Run servers:
   - Backend: `cd backend && npm run dev` (port 4000)
   - Frontend: `npm run dev` (Vite proxies /api and /uploads to 4000)
4. Optional: Set `GEMINI_API_KEY` in `.env.local` if needed.
