<script setup>
import { onMounted, reactive, ref } from 'vue'
import { api, img, money } from '../api'
import { useAuth } from '../stores/auth'
import { useCart } from '../stores/cart'

const auth = useAuth(), cart = useCart()
const form = reactive({ name: '', phone: '', city: '', street: '', house: '', apartment: '', payment: 'card' })
const error = ref('')
const loading = ref(false)
const done = ref(null)

onMounted(async () => {
  // Автозаполнение из профиля
  form.name = auth.user.name || ''
  form.phone = auth.user.phone || ''
  try { await cart.load() } catch (e) { error.value = e.message }
})

async function submit() {
  error.value = ''
  if (!form.name.trim() || !form.phone.trim() || !form.city.trim() || !form.street.trim() || !form.house.trim()) {
    error.value = 'Заполните имя, телефон, город, улицу и дом'
    return
  }
  loading.value = true
  try {
    done.value = await api('/orders', { method: 'POST', body: form })
    cart.clear()
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="page">
    <div class="container">
      <h1>Оформление заказа</h1>
      <div v-if="done" class="panel empty">
        <h3>Заказ №{{ done.id }} оформлен</h3>
        <p>Сумма заказа — {{ money(done.total) }}. Мы свяжемся с вами для подтверждения доставки.</p>
        <RouterLink to="/profile" class="btn">Мои заказы</RouterLink>
      </div>
      <div v-else-if="!cart.items.length" class="panel empty">
        <h3>Корзина пуста</h3>
        <p>Добавьте товары, чтобы оформить заказ.</p>
        <RouterLink to="/catalog" class="btn">В каталог</RouterLink>
      </div>
      <form v-else class="two" @submit.prevent="submit" novalidate>
        <div class="panel">
          <p v-if="error" class="alert" role="alert">{{ error }}</p>
          <h3 style="margin-bottom: 14px">Контактные данные</h3>
          <div class="row2">
            <div class="field"><label for="n">Имя</label><input id="n" v-model="form.name" autocomplete="name" /></div>
            <div class="field"><label for="ph">Телефон</label><input id="ph" v-model="form.phone" type="tel" placeholder="+375 29 000-00-00" autocomplete="tel" /></div>
          </div>
          <h3 style="margin: 8px 0 14px">Адрес доставки</h3>
          <div class="row2">
            <div class="field"><label for="c">Город</label><input id="c" v-model="form.city" autocomplete="address-level2" /></div>
            <div class="field"><label for="s">Улица</label><input id="s" v-model="form.street" autocomplete="address-line1" /></div>
            <div class="field"><label for="h">Дом</label><input id="h" v-model="form.house" /></div>
            <div class="field"><label for="a">Квартира</label><input id="a" v-model="form.apartment" /></div>
          </div>
          <h3 style="margin: 8px 0 14px">Способ оплаты</h3>
          <div class="radio">
            <label><input type="radio" value="card" v-model="form.payment" /> Картой онлайн</label>
            <label><input type="radio" value="cash" v-model="form.payment" /> При получении</label>
          </div>
        </div>
        <aside class="panel summary">
          <h3>Состав заказа</h3>
          <div v-for="i in cart.items" :key="i.product.id" class="sum-row" style="gap: 12px">
            <span>{{ i.product.name }} × {{ i.qty }}</span>
            <strong style="white-space: nowrap">{{ money(i.product.price * i.qty) }}</strong>
          </div>
          <div class="sum-row"><span>Количество</span><span>{{ cart.count }} шт.</span></div>
          <div class="sum-row total"><span>Итого</span><span>{{ money(cart.total) }}</span></div>
          <button class="btn block" :disabled="loading">Подтвердить заказ</button>
        </aside>
      </form>
    </div>
  </div>
</template>
