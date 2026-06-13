import { defineConfig } from '@tanstack/start/config'

export default defineConfig({
  tsr: {
    appDirectory: './app',
  },
  server: {
    port: 5173,
    strictPort: true,
  },
})
