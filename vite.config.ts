/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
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
})
