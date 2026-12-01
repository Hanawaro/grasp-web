import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// server.host = true — слушает все интерфейсы (0.0.0.0), чтобы dev-сервер
// был доступен с телефона по локальной сети (http://<IP-ПК>:5173).
// Настройки подтягиваются из переменных окружения (см. src/config/env.ts),
// но дефолтные значения заданы прямо здесь, чтобы проект работал сразу.
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    /*
     * PWA: офлайн-оболочка и кэш API. Роутинг запросов и очередь
     * мутаций описаны в src/pwa/sw.ts — плагин только собирает воркер.
     * registerType manual: регистрацией и предложением перезагрузки
     * управляет src/pwa/register.ts.
     */
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src/pwa',
      filename: 'sw.ts',
      injectRegister: false,
      registerType: 'prompt',
      manifest: false,
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest,woff2}'],
        globIgnores: ['**/*.map', 'registerSW.js'],
      },
      devOptions: { enabled: false },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  server: {
    host: process.env.VITE_DEV_HOST === 'localhost' ? 'localhost' : '0.0.0.0',
    port: Number(process.env.VITE_DEV_PORT ?? 5173),
    strictPort: false,
    // Разрешаем сборку/просмотр с телефона по LAN
    cors: true,
    // Backend Grasp.Api по умолчанию поднимается на :5169 (профиль http).
    // Прокси держит API на том же origin, что и SPA: CORS не нужен,
    // а allowedOrigins в backend остаётся пустым (запрет чужих origin).
    proxy: {
      '/api': {
        target: process.env.VITE_API_PROXY_TARGET ?? 'http://localhost:5169',
        changeOrigin: true,
      },
    },
  },
  preview: {
    host: true,
    port: Number(process.env.VITE_PREVIEW_PORT ?? 4173),
  },
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        // Явный ручной сплит для тяжёлых библиотек, чтобы роут /kit
        // не утяжелял бандл главной страницы.
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('framer-motion') || id.includes('motion')) {
              return 'vendor-motion'
            }
            if (id.includes('@radix-ui') || id.includes('@floating-ui')) {
              return 'vendor-radix'
            }
            if (id.includes('react-router')) {
              return 'vendor-router'
            }
            if (id.includes('@tanstack') || id.includes('zod')) {
              return 'vendor-data'
            }
            return 'vendor'
          }
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
  },
})
