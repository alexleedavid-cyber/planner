import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    // localStorage origin을 고정하기 위해 host/port를 강제 고정합니다.
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
  },
  preview: {
    // preview에서도 동일한 origin으로 열리도록 맞춰둡니다.
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
  },
})
