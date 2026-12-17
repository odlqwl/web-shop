<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../stores/auth'
import { useCart } from '../stores/cart'
import { useCatalog } from '../stores/catalog'
import { img } from '../api'

const auth = useAuth()
const cart = useCart()
const catalog = useCatalog()
const router = useRouter()
const q = ref('')

function search() {
  catalog.filters.search = q.value.trim()
  router.push('/catalog')
}
</script>

<template>
  <header class="header">
    <div class="container header-in">
      <RouterLink to="/" class="logo" aria-label="APEX — на главную">
        <svg viewBox="0 0 64 64"><path d="M4 56L26 14l10 16 8-10 16 36z" fill="#2f80c4" /><path d="M26 14l-9 17 7-3 4 6 5-9z" fill="#fff" /><path d="M44 20l-5 9 4-2 3 4 4-5z" fill="#cfe8f6" /></svg>
        APEX
      </RouterLink>
      <nav class="nav">
        <RouterLink to="/catalog">Каталог</RouterLink>
        <RouterLink v-if="auth.isAdmin" to="/admin">Админ-панель</RouterLink>
      </nav>
      <form class="search" @submit.prevent="search" role="search">
        <input v-model="q" placeholder="Поиск: лыжи, шлем, куртка…" aria-label="Поиск товаров" />
        <button aria-label="Найти"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg></button>
      </form>
      <div class="actions">
        <RouterLink to="/cart" class="icon-btn" aria-label="Корзина">
          <svg viewBox="0 0 24 24"><circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" /></svg>
          <span v-if="cart.count" class="badge">{{ cart.count }}</span>
        </RouterLink>
        <RouterLink v-if="auth.isAuth" to="/profile" class="avatar" aria-label="Личный кабинет">
          <img v-if="auth.user.avatar" :src="img(auth.user.avatar)" alt="" />
          <template v-else>{{ (auth.user.name || auth.user.email)[0].toUpperCase() }}</template>
        </RouterLink>
        <RouterLink v-else to="/auth/login" class="btn sm">Войти</RouterLink>
      </div>
    </div>
  </header>
</template>
