import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  },
  server: {
    port: 5173,
    open: true,
    // 代理配置 - 连接后端时修改这里的 target
    proxy: {
      '/api': {
        target: 'http://localhost:8080', // 改成你的后端地址
        changeOrigin: true
      }
    }
  }
})
