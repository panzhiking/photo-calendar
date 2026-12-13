import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: { host: '0.0.0.0', port: 5174 },
  // 预渲染会覆盖全部 38 个页面和 sitemap/robots，所以不清空旧目录也不会残留过期页面。
  // 这样做还能避免一次删除上百个文件触发安全保护导致构建中断。
  build: { emptyOutDir: false },
})
