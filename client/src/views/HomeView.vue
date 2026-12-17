<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { api, img } from '../api'
import { useCatalog } from '../stores/catalog'
import ProductCard from '../components/ProductCard.vue'

const router = useRouter()
const catalog = useCatalog()
const products = ref([])
const loading = ref(true)
const error = ref('')

const cats = [
  { name: 'Лыжи', img: 'img/ski.svg' },
  { name: 'Сноуборды', img: 'img/snowboard.svg' },
  { name: 'Коньки', img: 'img/skates.svg' },
  { name: 'Защита', img: 'img/helmet.svg' },
  { name: 'Одежда', img: 'img/jacket.svg' },
  { name: 'Аксессуары', img: 'img/poles.svg' },
]

function openCat(name) {
  catalog.reset()
  catalog.filters.category = name
  router.push('/catalog')
}

onMounted(async () => {
  try {
    products.value = await api('/products?sort=new&limit=6')
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="hero" :style="{ backgroundImage: `url(${img('img/hero.jpg')})` }">
    <div class="container hero-in">
      <div class="hero-text">
      <h1>Зима начинается с APEX</h1>
      <p>Лыжи, сноуборды, коньки и экипировка ведущих мировых брендов — всё для тех, кто выбирает снег, скорость и горные склоны.</p>
      <div class="hero-btns">
        <RouterLink to="/catalog" class="btn">Перейти в каталог</RouterLink>
        <a href="#new" class="btn glass">Новые товары</a>
      </div>
      </div>
    </div>
    <svg class="hero-art" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 52Q180 22 360 46T720 42T1080 50T1440 30V80H0z" fill="#e6f3fb" />
    </svg>
  </section>

  <section class="section">
    <div class="container">
      <h2>Выберите свой вид зимнего спорта</h2>
      <div class="cat-row">
        <button v-for="c in cats" :key="c.name" class="cat-tile" @click="openCat(c.name)">
          <img :src="c.img" :alt="c.name" />
          <span>{{ c.name }}</span>
        </button>
      </div>
    </div>
  </section>

  <section id="new" class="section alt">
    <div class="container">
      <h2>Новые товары</h2>
      <p v-if="error" class="alert">{{ error }}</p>
      <div v-else-if="loading" class="grid"><div v-for="i in 6" :key="i" class="skeleton"></div></div>
      <div v-else class="grid"><ProductCard v-for="p in products" :key="p.id" :p="p" /></div>
      <div style="text-align: center; margin-top: 32px">
        <RouterLink to="/catalog" class="btn ghost">Смотреть весь каталог</RouterLink>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container perks">
      <div><h3>Доставка по всей Беларуси</h3><p>Курьер привезёт заказ за 1–3 дня. При заказе от $100 доставка бесплатная.</p></div>
      <div><h3>Гарантия 12 месяцев</h3><p>На всё снаряжение действует гарантия. Если что-то пошло не так, заменим или вернём деньги.</p></div>
      <div><h3>Бренды мирового уровня</h3><p>Atomic, Burton, Salomon, Bauer и другие. Только оригинальная продукция.</p></div>
    </div>
  </section>
</template>
