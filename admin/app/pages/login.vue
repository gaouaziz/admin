<template>
  <main class="auth-page">
    <form class="auth-card" @submit.prevent="login">
      <img src="https://images.vogcar.site/images/logo-gaou-car.png" alt="Gaou Car" />
      <p class="eyebrow">ESPACE PROFESSIONNEL</p>
      <h1>Connexion</h1>
      <p class="intro">Connectez-vous à votre espace de gestion.</p>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <label>Adresse e-mail<input v-model="email" class="field" type="email" autocomplete="username" required /></label>
      <label>Mot de passe<input v-model="password" class="field" type="password" autocomplete="current-password" required /></label>
      <button class="primary" :disabled="loading">{{ loading ? 'Connexion…' : 'Se connecter' }}</button>
      <NuxtLink to="/forgot-password">Mot de passe oublié ?</NuxtLink>
    </form>
  </main>
</template>

<script setup lang="ts">
const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)
const { fetch: fetchSession } = useUserSession()
async function login() {
  loading.value = true
  error.value = ''
  try {
    await $fetch('/api/auth/login', { method: 'POST', body: { email: email.value, password: password.value } })
    await fetchSession()
    await navigateTo('/')
  } catch (cause: unknown) {
    const requestError = cause as { data?: { statusMessage?: string } }
    error.value = requestError.data?.statusMessage || 'Connexion impossible. Vérifiez vos identifiants.'
  } finally { loading.value = false }
}
</script>

<style scoped>
.auth-page{min-height:100vh;display:grid;place-items:center;padding:24px;background:#f5f7f5}.auth-card{width:min(100%,420px);display:grid;gap:15px;padding:34px;background:#fff;border:1px solid #e8ece9;border-radius:14px;box-shadow:0 12px 40px #1b352512}.auth-card img{width:145px;max-height:72px;object-fit:contain;margin-bottom:8px}.eyebrow{margin:0;color:#b78300;font-size:11px;font-weight:700;letter-spacing:1px}.auth-card h1{margin:0;font:700 29px Manrope,sans-serif}.intro{margin:-8px 0 4px;color:#7e8b83;font-size:14px}.auth-card label{display:grid;gap:7px;color:#536158;font-size:13px;font-weight:600}.field{height:42px;border:1px solid #dfe6e1;border-radius:7px;padding:0 11px;font:inherit}.primary{height:42px;border:0;border-radius:7px;background:#b78300;color:#fff;font-weight:700}.auth-card>a{color:#a87500;text-align:center;font-size:13px}.error{padding:10px;border-radius:7px;background:#fff1ef;color:#a13d32;font-size:13px}
</style>
