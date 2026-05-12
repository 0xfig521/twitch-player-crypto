// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-05-01',

  devtools: { enabled: true },

  devServer: {
    port: 3100,
  },

  modules: ['@nuxtjs/tailwindcss', '@vueuse/nuxt'],

  css: ['~/assets/css/hacker.css'],

  vue: {
    compilerOptions: {
      isCustomElement: (tag: string) => tag.startsWith('mysten-'),
    },
  },

  nitro: {
    experimental: {
      websocket: true,
    },
  },

  tailwindcss: {
    cssPath: '~/assets/css/tailwind.css',
    configPath: 'tailwind.config.js',
  },
})
