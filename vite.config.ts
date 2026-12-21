import path from 'path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  base: '/',
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 1800,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom', 'zustand'],
          db: ['dexie', 'dexie-react-hooks'],
          charts: ['recharts'],
          tables: ['@tanstack/react-table'],
          exports: ['jspdf', 'jspdf-autotable', 'exceljs', 'papaparse'],
          icons: ['lucide-react'],
        },
      },
    },
  },
})
