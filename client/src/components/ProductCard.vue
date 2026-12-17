<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuth } from '../stores/auth'
import { useCart } from '../stores/cart'
import { useUi } from '../stores/ui'
import { img, money, fallback } from '../api'

const props = defineProps({ p: { type: Object, required: true } })
const auth = useAuth(), cart = useCart(), ui = useUi(), router = useRouter(), route = useRoute()
const busy = ref(false)

async function add() {
  if (!auth.isAuth) return router.push({ path: '/auth/login', query: { redirect: route.fullPath } })
  busy.value = true
  try {
    await cart.add(props.p.id)
    ui.toast('Товар добавлен в корзину')
  } catch (e) {
    ui.toast(e.message, true)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <article class="pcard">
    <RouterLink :to="`/catalog/${p.id}`" class="pimg">
      <img :src="img(p.image)" :alt="p.name" loading="lazy" @error="fallback" />
      <span v-if="p.stock <= 0" class="tag">Нет в наличии</span>
    </RouterLink>
    <div class="pbody">
      <span class="brand">{{ p.brand }}</span>
      <RouterLink :to="`/catalog/${p.id}`" class="pname">{{ p.name }}</RouterLink>
      <span class="rating">★ {{ Number(p.rating).toFixed(1) }}</span>
      <div class="pfoot">
        <strong class="price">{{ money(p.price) }}</strong>
        <button class="btn sm" :disabled="p.stock <= 0 || busy" @click="add">В корзину</button>
      </div>
    </div>
  </article>
</template>
