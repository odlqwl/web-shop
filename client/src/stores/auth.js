import { defineStore } from 'pinia'
import { api } from '../api'
import { useCart } from './cart'

export const useAuth = defineStore('auth', {
  state: () => ({ user: null, token: localStorage.getItem('apex_token') || '', ready: false }),
  getters: {
    isAuth: (s) => !!s.user,
    isAdmin: (s) => s.user?.role === 'admin',
  },
  actions: {
    setSession(token, user) {
      this.token = token
      this.user = user
      localStorage.setItem('apex_token', token)
    },
    async init() {
      if (this.token) {
        try {
          this.user = await api('/auth/me')
        } catch (e) {
          if (e.status === 401) this.logout()
        }
      }
      this.ready = true
    },
    async login(email, password) {
      const r = await api('/auth/login', { method: 'POST', body: { email, password } })
      this.setSession(r.token, r.user)
    },
    async register(email, password) {
      const r = await api('/auth/register', { method: 'POST', body: { email, password } })
      this.setSession(r.token, r.user)
    },
    async updateProfile(p) {
      this.user = await api('/auth/me', { method: 'PUT', body: p })
    },
    logout() {
      this.token = ''
      this.user = null
      localStorage.removeItem('apex_token')
      useCart().clear()
    },
  },
})
