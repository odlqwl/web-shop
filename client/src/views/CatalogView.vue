<script setup>
import { onMounted, watch } from 'vue'
import { useCatalog } from '../stores/catalog'
import ProductCard from '../components/ProductCard.vue'
import { money } from '../api'

const c = useCatalog()
let timer

onMounted(() => {
  c.loadMeta()
  c.load()
})
watch(() => c.filters, () => {
  clearTimeout(timer)
  timer = setTimeout(() => c.load(), 300)
}, { deep: true })
</script>

<template>
  <div class="page">
    <div class="container">
      <h1>Каталог товаров</h1>

      <div class="cats">
        <button class="pill" :class="{ on: !c.filters.category }" @click="c.filters.category = ''">Все</button>
        <button v-for="cat in c.meta.categories" :key="cat" class="pill" :class="{ on: c.filters.category === cat }" @click="c.filters.category = cat">{{ cat }}</button>
      </div>

      <div class="catalog">
        <aside class="panel filters">
          <h3>Цена, $</h3>
          <div class="row2">
            <input class="select" type="number" min="0" v-model="c.filters.minPrice" :placeholder="`От $${c.meta.minPrice}`" aria-label="Цена от" />
            <input class="select" type="number" min="0" v-model="c.filters.maxPrice" :placeholder="`До $${c.meta.maxPrice}`" aria-label="Цена до" />
          </div>
          <h3>Бренд</h3>
          <div class="checks">
            <label v-for="b in c.meta.brands" :key="b"><input type="checkbox" :value="b" v-model="c.filters.brands" /> {{ b }}</label>
          </div>
          <h3>Вид спорта</h3>
          <div class="checks">
            <label><input type="radio" value="" v-model="c.filters.sport" /> Любой</label>
            <label v-for="s in c.meta.sports" :key="s"><input type="radio" :value="s" v-model="c.filters.sport" /> {{ s }}</label>
          </div>
          <button class="btn ghost sm block" style="margin-top: 20px" @click="c.reset()">Сбросить фильтры</button>
        </aside>

        <section>
          <div class="toolbar">
            <span class="muted">
              <template v-if="c.filters.search">Поиск «{{ c.filters.search }}»: </template>Найдено товаров: {{ c.products.length }}
              <button v-if="c.filters.search" class="link" @click="c.filters.search = ''">Очистить поиск</button>
            </span>
            <select class="select" v-model="c.filters.sort" aria-label="Сортировка">
              <option value="name">По названию (А–Я)</option>
              <option value="name_desc">По названию (Я–А)</option>
              <option value="price_asc">Сначала дешёвые</option>
              <option value="price_desc">Сначала дорогие</option>
              <option value="rating">По рейтингу</option>
            </select>
          </div>
          <p v-if="c.error" class="alert">{{ c.error }}</p>
          <div v-else-if="c.loading && !c.products.length" class="grid"><div v-for="i in 6" :key="i" class="skeleton"></div></div>
          <div v-else-if="!c.products.length" class="panel empty">
            <h3>Ничего не нашлось</h3>
            <p>Попробуйте изменить запрос или сбросить фильтры.</p>
            <button class="btn" @click="c.reset()">Сбросить фильтры</button>
          </div>
          <div v-else class="grid"><ProductCard v-for="p in c.products" :key="p.id" :p="p" /></div>
        </section>
      </div>
    </div>
  </div>
</template>
