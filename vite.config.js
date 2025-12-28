import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    // 配置路径别名
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  server: {
    // 配置服务器代理，用于将前端API请求转发到后端
    proxy: {
      '/api': {
        target: 'http://localhost:8080', // 后端服务的地址，请根据实际情况修改
        changeOrigin: true, // 允许跨域
        rewrite: (path) => path.replace(/^\/api/, ''), // 重写路径，移除/api前缀
        secure: false, // 允许非HTTPS请求
        timeout: 60000, // 超时时间，单位毫秒
        headers: {
          'Connection': 'keep-alive'
        },
        // 日志级别配置
        logLevel: 'info' // 可选值: 'info', 'debug', 'warn', 'error'
      }
    },
    port: 3000, // 前端开发服务器端口
    strictPort: false // 如果端口已被占用，自动寻找可用端口
  }
})
