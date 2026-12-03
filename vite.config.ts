import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [
    react(),
    {
      name: 'iqiyi-copy',
      transformIndexHtml(html) {
        if (mode !== 'iqiyi') return html
        return html
          .replace(/\s*<link\s+rel="icon"[\s\S]*?\/>/, '')
          .replace('柴油朋克叙事游戏', '柴油朋克互动叙事作品')
      },
    },
  ],
  server: {
    host: true,
    port: 5173,
  },
  build: {
    outDir: mode === 'iqiyi' ? 'dist-iqiyi' : 'dist',
    assetsDir: 'assets',
    sourcemap: false,
  },
}))
