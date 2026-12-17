<script setup>
import { watch } from 'vue'
import AppHeader from './components/AppHeader.vue'
import AppFooter from './components/AppFooter.vue'
import { useAuth } from './stores/auth'
import { useCart } from './stores/cart'
import { useUi } from './stores/ui'

const auth = useAuth()
const cart = useCart()
const ui = useUi()

// Корзина подгружается при входе пользователя
watch(
  () => auth.user?.id,
  (id) => (id ? cart.load().catch(() => {}) : cart.clear()),
  { immediate: true }
)
</script>

<template>
  <AppHeader />
  <main><RouterView /></main>
  <AppFooter />
  <Transition name="fade">
    <div v-if="ui.msg" class="toast" :class="{ err: ui.err }" role="status">{{ ui.msg }}</div>
  </Transition>
</template>
