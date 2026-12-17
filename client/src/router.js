import { createRouter, createWebHashHistory } from 'vue-router'
import { useAuth } from './stores/auth'

const routes = [
  { path: '/', component: () => import('./views/HomeView.vue') },
  { path: '/auth', redirect: '/auth/login' },
  { path: '/auth/:mode(login|register)', component: () => import('./views/AuthView.vue'), meta: { guest: true } },
  { path: '/catalog', component: () => import('./views/CatalogView.vue') },
  { path: '/catalog/:id', component: () => import('./views/ProductView.vue') },
  { path: '/profile', component: () => import('./views/ProfileView.vue'), meta: { auth: true } },
  { path: '/cart', component: () => import('./views/CartView.vue'), meta: { auth: true } },
  { path: '/order', component: () => import('./views/OrderView.vue'), meta: { auth: true } },
  { path: '/admin', component: () => import('./views/AdminView.vue'), meta: { auth: true, admin: true } },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach(async (to) => {
  const auth = useAuth()
  if (!auth.ready) await auth.init()
  if (to.meta.auth && !auth.isAuth) return { path: '/auth/login', query: { redirect: to.fullPath } }
  if (to.meta.admin && !auth.isAdmin) return '/'
  if (to.meta.guest && auth.isAuth) return '/'
})

export default router
