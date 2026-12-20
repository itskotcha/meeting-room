import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// ระหว่างพัฒนา ส่งทุก request ที่ขึ้นต้นด้วย /api ไปให้ Express (พอร์ต 3001)
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
})
