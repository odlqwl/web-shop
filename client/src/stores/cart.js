import { defineStore } from 'pinia'
import { api } from '../api'

export const useCart = defineStore('cart', {
  state: () => ({ items: [] }),
  getters: {
    count: (s) => s.items.reduce((a, i) => a + i.qty, 0),
    total: (s) => s.items.reduce((a, i) => a + i.qty * Number(i.product.price), 0),
  },
  actions: {
    async load() {
      this.items = await api('/cart')
    },
    async add(productId, qty = 1) {
      this.items = await api('/cart', { method: 'POST', body: { productId, qty } })
    },
    async setQty(id, qty) {
      this.items = await api(`/cart/${id}`, { method: 'PUT', body: { qty } })
    },
    async remove(id) {
      this.items = await api(`/cart/${id}`, { method: 'DELETE' })
    },
    clear() {
      this.items = []
    },
  },
})
