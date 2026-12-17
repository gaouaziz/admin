// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['nuxt-auth-utils'],
  runtimeConfig: {
    zohoUser: '',
    zohoPass: '',
    appUrl: '',
    session: { maxAge: 60 * 60 * 12 },
  },
})
