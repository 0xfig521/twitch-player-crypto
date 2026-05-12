import { defineConfig } from 'vite-plus'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  resolve: {
    alias: {
      '~': fileURLToPath(new URL('./app/', import.meta.url)),
      '#shared': fileURLToPath(new URL('./shared/', import.meta.url)),
    },
  },

  test: {
    environment: 'jsdom',
    globals: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
    },
  },

  lint: {
    ignorePatterns: ['node_modules', '.nuxt', '.output', 'dist'],
  },

  fmt: {
    singleQuote: true,
    semi: false,
  },
})
