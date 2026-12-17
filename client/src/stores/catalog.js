import { defineStore } from 'pinia'
import { api } from '../api'

const emptyFilters = () => ({ search: '', category: '', sport: '', brands: [], minPrice: '', maxPrice: '', sort: 'name' })

export const useCatalog = defineStore('catalog', {
  state: () => ({
    products: [],
    loading: false,
    error: '',
    meta: { brands: [], categories: [], sports: [], minPrice: 0, maxPrice: 0 },
    filters: emptyFilters(),
  }),
  actions: {
    async loadMeta() {
      try {
        this.meta = await api('/products/meta')
      } catch {
        /* ошибка покажется при загрузке списка */
      }
    },
    async load() {
      this.loading = true
      this.error = ''
      const f = this.filters
      const p = new URLSearchParams()
      if (f.search) p.set('search', f.search)
      if (f.category) p.set('category', f.category)
      if (f.sport) p.set('sport', f.sport)
      if (f.brands.length) p.set('brand', f.brands.join(','))
      if (f.minPrice !== '' && f.minPrice != null) p.set('minPrice', f.minPrice)
      if (f.maxPrice !== '' && f.maxPrice != null) p.set('maxPrice', f.maxPrice)
      p.set('sort', f.sort)
      try {
        this.products = await api('/products?' + p)
      } catch (e) {
        this.error = e.message
      } finally {
        this.loading = false
      }
    },
    reset() {
      this.filters = emptyFilters()
    },
  },
})
