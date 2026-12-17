<script setup>
import { onMounted, reactive, ref } from 'vue'
import { api, money } from '../api'
import { useUi } from '../stores/ui'

const ui = useUi()
const tab = ref('products')
const products = ref([])
const orders = ref([])
const users = ref([])
const show = ref(false)
const editId = ref(null)
const error = ref('')
const blank = () => ({ name: '', brand: '', price: '', category: '', sport: '', stock: 0, rating: 4.5, image: '', description: '' })
const form = reactive(blank())

const STATUS = { new: 'Новый', processing: 'В обработке', shipped: 'Отправлен', done: 'Выполнен', cancelled: 'Отменён' }

const guard = async (fn) => { try { await fn() } catch (e) { ui.toast(e.message, true) } }
const loadProducts = () => guard(async () => (products.value = await api('/products?sort=new')))

onMounted(() => {
  loadProducts()
  guard(async () => (orders.value = await api('/admin/orders')))
  guard(async () => (users.value = await api('/admin/users')))
})

function openForm(p) {
  editId.value = p?.id ?? null
  Object.assign(form, p ? { ...blank(), ...p } : blank())
  error.value = ''
  show.value = true
}
async function save() {
  error.value = ''
  try {
    const opts = { method: editId.value ? 'PUT' : 'POST', body: { ...form } }
    await api(editId.value ? `/products/${editId.value}` : '/products', opts)
    show.value = false
    ui.toast(editId.value ? 'Товар обновлён' : 'Товар добавлен')
    loadProducts()
  } catch (e) {
    error.value = e.message
  }
}
const remove = (p) => guard(async () => {
  if (!confirm(`Удалить «${p.name}»?`)) return
  await api(`/products/${p.id}`, { method: 'DELETE' })
  ui.toast('Товар удалён')
  loadProducts()
})
const setStatus = (o, status) => guard(async () => {
  await api(`/admin/orders/${o.id}`, { method: 'PATCH', body: { status } })
  o.status = status
  ui.toast('Статус обновлён')
})
const setRole = (u, role) => guard(async () => {
  try {
    await api(`/admin/users/${u.id}`, { method: 'PATCH', body: { role } })
    u.role = role
    ui.toast('Роль изменена')
  } catch (e) {
    users.value = await api('/admin/users')
    throw e
  }
})
</script>

<template>
  <div class="page">
    <div class="container">
      <h1>Админ-панель</h1>
      <div class="tabs" style="max-width: 460px">
        <button :class="{ on: tab === 'products' }" @click="tab = 'products'">Товары</button>
        <button :class="{ on: tab === 'orders' }" @click="tab = 'orders'">Заказы</button>
        <button :class="{ on: tab === 'users' }" @click="tab = 'users'">Пользователи</button>
      </div>

      <div class="panel">
        <template v-if="tab === 'products'">
          <div class="admin-bar">
            <span class="muted">Товаров: {{ products.length }}</span>
            <button class="btn sm" @click="openForm()">+ Добавить товар</button>
          </div>
          <div class="table-wrap">
            <table class="tbl">
              <thead><tr><th>Название</th><th>Цена</th><th>Наличие</th><th></th></tr></thead>
              <tbody>
                <tr v-for="p in products" :key="p.id">
                  <td><strong>{{ p.name }}</strong><div class="muted">{{ p.brand }} · {{ p.category }}</div></td>
                  <td>{{ money(p.price) }}</td>
                  <td>{{ p.stock > 0 ? p.stock + ' шт.' : 'Нет в наличии' }}</td>
                  <td><div class="acts">
                    <button class="btn ghost sm" @click="openForm(p)">Редактировать</button>
                    <button class="btn danger sm" @click="remove(p)">Удалить</button>
                  </div></td>
                </tr>
              </tbody>
            </table>
          </div>
        </template>

        <div v-else-if="tab === 'orders'" class="table-wrap">
          <p v-if="!orders.length" class="empty">Заказов пока нет.</p>
          <table v-else class="tbl">
            <thead><tr><th>№</th><th>Клиент</th><th>Адрес</th><th>Состав</th><th>Сумма</th><th>Статус</th></tr></thead>
            <tbody>
              <tr v-for="o in orders" :key="o.id">
                <td>{{ o.id }}</td>
                <td>{{ o.name }}<div class="muted">{{ o.phone }}</div></td>
                <td>{{ o.city }}, {{ o.street }}, {{ o.house }}<span v-if="o.apartment">, кв. {{ o.apartment }}</span><div class="muted">{{ o.payment === 'card' ? 'Картой онлайн' : 'При получении' }}</div></td>
                <td><div v-for="i in o.items" :key="i.id">{{ i.name }} × {{ i.qty }}</div></td>
                <td>{{ money(o.total) }}</td>
                <td>
                  <select class="select" :value="o.status" @change="setStatus(o, $event.target.value)">
                    <option v-for="(label, key) in STATUS" :key="key" :value="key">{{ label }}</option>
                  </select>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-else class="table-wrap">
          <table class="tbl">
            <thead><tr><th>Имя</th><th>Email</th><th>Телефон</th><th>Роль</th></tr></thead>
            <tbody>
              <tr v-for="u in users" :key="u.id">
                <td>{{ u.name }}</td>
                <td>{{ u.email }}</td>
                <td>{{ u.phone || '—' }}</td>
                <td>
                  <select class="select" :value="u.role" @change="setRole(u, $event.target.value)">
                    <option value="user">Пользователь</option>
                    <option value="admin">Администратор</option>
                  </select>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div v-if="show" class="modal-bg" @click.self="show = false">
      <form class="panel modal" @submit.prevent="save">
        <h3>{{ editId ? 'Редактирование товара' : 'Новый товар' }}</h3>
        <p v-if="error" class="alert">{{ error }}</p>
        <div class="field"><label>Название</label><input v-model="form.name" required /></div>
        <div class="row2">
          <div class="field"><label>Бренд</label><input v-model="form.brand" required /></div>
          <div class="field"><label>Цена, $</label><input v-model="form.price" type="number" min="0" required /></div>
          <div class="field"><label>Категория</label><input v-model="form.category" list="cats" required /></div>
          <div class="field"><label>Вид спорта</label><input v-model="form.sport" /></div>
          <div class="field"><label>Количество на складе</label><input v-model="form.stock" type="number" min="0" /></div>
          <div class="field"><label>Рейтинг (0–5)</label><input v-model="form.rating" type="number" min="0" max="5" step="0.1" /></div>
        </div>
        <datalist id="cats"><option>Лыжи</option><option>Сноуборды</option><option>Коньки</option><option>Защита</option><option>Одежда</option><option>Аксессуары</option></datalist>
        <div class="field"><label>Ссылка на фото (например, img/ski.svg или https://…)</label><input v-model="form.image" /></div>
        <div class="field"><label>Описание</label><textarea v-model="form.description" rows="4"></textarea></div>
        <div class="modal-btns">
          <button type="button" class="btn ghost" @click="show = false">Отмена</button>
          <button class="btn">Сохранить</button>
        </div>
      </form>
    </div>
  </div>
</template>
