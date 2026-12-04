/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

/** Vercel builds must point at the real HTTPS backend; a silent localhost fallback would ship a dead app. */
function checkDeployEnv(mode: string) {
  if (!process.env.VERCEL) return
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const missing = ['VITE_API_URL', 'VITE_GOOGLE_CLIENT_ID'].filter((key) => !env[key])
  if (missing.length) throw new Error(`Missing env on Vercel: ${missing.join(', ')}`)
  if (!env.VITE_API_URL.startsWith('https://'))
    throw new Error('VITE_API_URL must start with https:// (the site is served over HTTPS)')
}

export default defineConfig(({ mode }) => {
  checkDeployEnv(mode)
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    build: {
      rolldownOptions: {
        output: {
          // Stable vendor chunks: shipping new app code does not invalidate the cached libraries.
          codeSplitting: {
            groups: [
              {
                name: 'react',
                test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
                priority: 5,
              },
              { name: 'router', test: /node_modules[\\/]react-router/, priority: 4 },
              { name: 'query', test: /node_modules[\\/]@tanstack/, priority: 3 },
              { name: 'stomp', test: /node_modules[\\/]@stomp/, priority: 2 },
              // Voice only loads with the game screen.
              {
                name: 'livekit',
                test: /node_modules[\\/](livekit-client|@livekit|@bufbuild)/,
                priority: 2,
              },
              { name: 'vendor', test: /node_modules/, priority: 1 },
            ],
          },
        },
      },
    },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      css: false,
      globals: true,
      // Tests use the mock Google button whatever the local .env says.
      env: { VITE_GOOGLE_AUTH_MOCK: 'true' },
    },
  }
})
