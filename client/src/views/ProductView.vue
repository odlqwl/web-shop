<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, img, money, stars, fallback } from '../api'
import { useAuth } from '../stores/auth'
import { useCart } from '../stores/cart'
import { useUi } from '../stores/ui'

const route = useRoute(), router = useRouter()
const auth = useAuth(), cart = useCart(), ui = useUi()
const p = ref(null)
const error = ref('')
const busy = ref(false)

watch(() => route.params.id, async (id) => {
  p.value = null
  error.value = ''
  try {
    p.value = await api(`/products/${id}`)
  } catch (e) {
    error.value = e.message
  }
}, { immediate: true })

async function add() {
  if (!auth.isAuth) return router.push({ path: '/auth/login', query: { redirect: route.fullPath } })
  busy.value = true
  try {
    await cart.add(p.value.id)
    ui.toast('Товар добавлен в корзину')
  } catch (e) {
    ui.toast(e.message, true)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="page">
    <div class="container">
      <RouterLink to="/catalog" class="crumbs">← Вернуться в каталог</RouterLink>
      <div v-if="error" class="panel empty"><h3>{{ error }}</h3><RouterLink to="/catalog" class="btn">В каталог</RouterLink></div>
      <div v-else-if="!p" class="skeleton" style="height: 420px"></div>
      <div v-else class="product">
        <div class="product-img"><img :src="img(p.image)" :alt="p.name" @error="fallback" /></div>
        <div>
          <span class="brand">{{ p.brand }}</span>
          <h1>{{ p.name }}</h1>
          <span class="rating">{{ stars(p.rating) }} {{ Number(p.rating).toFixed(1) }}</span>
          <strong class="price">{{ money(p.price) }}</strong>
          <p class="stock" :class="{ out: p.stock <= 0 }">{{ p.stock > 0 ? `В наличии: ${p.stock} шт.` : 'Нет в наличии' }}</p>
          <p style="margin-top: 16px">{{ p.description }}</p>
          <table class="specs">
            <tr><td>Бренд</td><td>{{ p.brand }}</td></tr>
            <tr><td>Категория</td><td>{{ p.category }}</td></tr>
            <tr v-if="p.sport"><td>Вид спорта</td><td>{{ p.sport }}</td></tr>
            <tr><td>Артикул</td><td>APX-{{ String(p.id).padStart(5, '0') }}</td></tr>
          </table>
          <button class="btn" :disabled="p.stock <= 0 || busy" @click="add">Добавить в корзину</button>
        </div>
      </div>
    </div>
  </div>
</template>
