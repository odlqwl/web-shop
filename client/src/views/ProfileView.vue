<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { api, img, money } from '../api'
import { useAuth } from '../stores/auth'
import { useUi } from '../stores/ui'

const auth = useAuth(), ui = useUi(), router = useRouter()
const editing = ref(false)
const form = reactive({ name: '', phone: '', avatar: '' })
const orders = ref([])
const error = ref('')

const STATUS = { new: 'Новый', processing: 'В обработке', shipped: 'Отправлен', done: 'Выполнен', cancelled: 'Отменён' }

function startEdit() {
  Object.assign(form, { name: auth.user.name || '', phone: auth.user.phone || '', avatar: auth.user.avatar || '' })
  error.value = ''
  editing.value = true
}
async function save() {
  error.value = ''
  try {
    await auth.updateProfile(form)
    editing.value = false
    ui.toast('Профиль обновлён')
  } catch (e) {
    error.value = e.message
  }
}
function logout() {
  auth.logout()
  router.push('/')
}
onMounted(async () => {
  try { orders.value = await api('/orders') } catch (e) { ui.toast(e.message, true) }
})
</script>

<template>
  <div class="page">
    <div class="container">
      <h1>Личный кабинет</h1>
      <div class="profile">
        <div class="panel pdata">
          <div class="big-avatar">
            <img v-if="auth.user.avatar" :src="img(auth.user.avatar)" alt="Фото профиля" />
            <template v-else>{{ (auth.user.name || auth.user.email)[0].toUpperCase() }}</template>
          </div>
          <template v-if="!editing">
            <h2>{{ auth.user.name || 'Без имени' }}</h2>
            <p>{{ auth.user.email }}</p>
            <p>{{ auth.user.phone || 'Телефон не указан' }}</p>
            <button class="btn sm block" @click="startEdit">Редактировать</button>
            <RouterLink v-if="auth.isAdmin" to="/admin" class="btn ghost sm block" style="margin-top: 10px">Админ-панель</RouterLink>
            <button class="btn ghost sm block" style="margin-top: 10px" @click="logout">Выйти</button>
          </template>
          <form v-else style="text-align: left; margin-top: 12px" @submit.prevent="save">
            <p v-if="error" class="alert">{{ error }}</p>
            <div class="field"><label for="pn">Имя</label><input id="pn" v-model="form.name" /></div>
            <div class="field"><label for="pp">Телефон</label><input id="pp" v-model="form.phone" type="tel" /></div>
            <div class="field"><label for="pa">Ссылка на фото</label><input id="pa" v-model="form.avatar" placeholder="https://…" /></div>
            <button class="btn sm block">Сохранить</button>
            <button type="button" class="btn ghost sm block" style="margin-top: 10px" @click="editing = false">Отмена</button>
          </form>
        </div>

        <div class="panel">
          <h2 class="title" style="font-size: 22px">Мои заказы</h2>
          <div v-if="!orders.length" class="empty" style="padding: 24px 0">
            <p>Вы ещё ничего не заказывали.</p>
            <RouterLink to="/catalog" class="btn">Выбрать снаряжение</RouterLink>
          </div>
          <div v-for="o in orders" :key="o.id" class="order">
            <div class="order-h">
              <span>Заказ №{{ o.id }} от {{ new Date(o.created_at).toLocaleDateString('ru-RU') }}</span>
              <span class="status" :class="o.status">{{ STATUS[o.status] || o.status }}</span>
            </div>
            <ul class="muted" style="margin: 8px 0">
              <li v-for="i in o.items" :key="i.id">{{ i.name }} × {{ i.qty }}</li>
            </ul>
            <strong>{{ money(o.total) }}</strong>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
