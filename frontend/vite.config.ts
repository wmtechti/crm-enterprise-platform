import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Dev/preview: same-origin proxy so the SPA can call /api, /swagger and
// /health relative paths (backend CORS also allows localhost:5173 as a
// fallback when VITE_API_BASE_URL points straight at the API).
const apiTarget = process.env.VITE_API_PROXY_TARGET ?? 'http://localhost:5000'

const proxy = {
  '/api': { target: apiTarget, changeOrigin: true },
  '/swagger': { target: apiTarget, changeOrigin: true },
  '/health': { target: apiTarget, changeOrigin: true },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: { proxy },
  preview: { proxy },
})
