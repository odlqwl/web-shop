<script setup>
import { onMounted, ref } from 'vue'
import { useCart } from '../stores/cart'
import { useUi } from '../stores/ui'
import { img, money, fallback } from '../api'

const cart = useCart(), ui = useUi()
const loading = ref(true)

onMounted(async () => {
  try { await cart.load() } catch (e) { ui.toast(e.message, true) } finally { loading.value = false }
})
const run = async (fn) => { try { await fn() } catch (e) { ui.toast(e.message, true) } }
</script>

<template>
  <div class="page">
    <div class="container">
      <h1>Корзина</h1>
      <div v-if="!loading && !cart.items.length" class="panel empty">
        <h3>В корзине пока пусто</h3>
        <p>Загляните в каталог — там уже ждёт зимнее снаряжение.</p>
        <RouterLink to="/catalog" class="btn">Перейти в каталог</RouterLink>
      </div>
      <div v-else class="two">
        <div class="panel">
          <div v-for="i in cart.items" :key="i.product.id" class="line">
            <img :src="img(i.product.image)" :alt="i.product.name" @error="fallback" />
            <div>
              <RouterLink :to="`/catalog/${i.product.id}`" class="nm">{{ i.product.name }}</RouterLink>
              <div class="muted">{{ i.product.brand }} · {{ money(i.product.price) }}</div>
              <button class="link" @click="run(() => cart.remove(i.product.id))">Удалить</button>
            </div>
            <div class="qty">
              <button :disabled="i.qty <= 1" @click="run(() => cart.setQty(i.product.id, i.qty - 1))" aria-label="Меньше">−</button>
              <span>{{ i.qty }}</span>
              <button :disabled="i.qty >= i.product.stock" @click="run(() => cart.setQty(i.product.id, i.qty + 1))" aria-label="Больше">+</button>
            </div>
            <strong class="price">{{ money(i.product.price * i.qty) }}</strong>
          </div>
        </div>
        <aside class="panel summary">
          <h3>Итого</h3>
          <div class="sum-row"><span>Товаров</span><span>{{ cart.count }} шт.</span></div>
          <div class="sum-row total"><span>К оплате</span><span>{{ money(cart.total) }}</span></div>
          <RouterLink to="/order" class="btn block">Перейти к оформлению заказа</RouterLink>
        </aside>
      </div>
    </div>
  </div>
</template>
