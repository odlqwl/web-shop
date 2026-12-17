<script setup>
import { ref, computed, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuth } from '../stores/auth'

const auth = useAuth()
const route = useRoute()
const router = useRouter()
const isReg = computed(() => route.params.mode === 'register')
const form = reactive({ email: '', password: '', confirm: '' })
const errors = reactive({})
const serverError = ref('')
const info = ref('')
const loading = ref(false)

function validate() {
  Object.keys(errors).forEach((k) => delete errors[k])
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = 'Введите корректный email'
  if (form.password.length < 6) errors.password = 'Пароль — минимум 6 символов'
  if (isReg.value && form.confirm !== form.password) errors.confirm = 'Пароли не совпадают'
  return !Object.keys(errors).length
}

async function submit() {
  serverError.value = ''
  info.value = ''
  if (!validate()) return
  loading.value = true
  try {
    if (isReg.value) await auth.register(form.email, form.password)
    else await auth.login(form.email, form.password)
    router.replace(route.query.redirect || '/')
  } catch (e) {
    serverError.value = e.message
  } finally {
    loading.value = false
  }
}

function forgot() {
  info.value = 'Для восстановления пароля напишите на support@apex.by — мы поможем.'
}
</script>

<template>
  <div class="auth-wrap">
    <div class="panel auth-card">
      <div class="tabs">
        <RouterLink :class="{ on: !isReg }" :to="{ path: '/auth/login', query: route.query }">Вход</RouterLink>
        <RouterLink :class="{ on: isReg }" :to="{ path: '/auth/register', query: route.query }">Регистрация</RouterLink>
      </div>
      <form @submit.prevent="submit" novalidate>
        <p v-if="serverError" class="alert" role="alert">{{ serverError }}</p>
        <p v-if="info" class="alert ok">{{ info }}</p>
        <div class="field" :class="{ err: errors.email }">
          <label for="email">Email</label>
          <input id="email" v-model="form.email" type="email" autocomplete="email" placeholder="you@example.com" />
          <span v-if="errors.email" class="err-text">{{ errors.email }}</span>
        </div>
        <div class="field" :class="{ err: errors.password }">
          <label for="pw">Пароль</label>
          <input id="pw" v-model="form.password" type="password" :autocomplete="isReg ? 'new-password' : 'current-password'" />
          <span v-if="errors.password" class="err-text">{{ errors.password }}</span>
        </div>
        <div v-if="isReg" class="field" :class="{ err: errors.confirm }">
          <label for="pw2">Подтверждение пароля</label>
          <input id="pw2" v-model="form.confirm" type="password" autocomplete="new-password" />
          <span v-if="errors.confirm" class="err-text">{{ errors.confirm }}</span>
        </div>
        <button class="btn block" :disabled="loading">{{ isReg ? 'Зарегистрироваться' : 'Войти' }}</button>
        <p v-if="!isReg" style="text-align: center; margin-top: 16px">
          <button type="button" class="link" @click="forgot">Восстановить пароль</button>
        </p>
      </form>
    </div>
  </div>
</template>
