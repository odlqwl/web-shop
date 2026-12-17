import { Router } from 'express'
import { db, must } from '../db.js'
import { auth } from '../middleware.js'

const r = Router()
r.use(auth)

// Корзина хранится в users.cart как [{ id, qty }]
async function view(cart) {
  if (!cart.length) return []
  const rows = must(await db.from('products').select('*').in('id', cart.map((c) => c.id)))
  const map = new Map(rows.map((p) => [p.id, p]))
  return cart.filter((c) => map.has(c.id)).map((c) => ({ product: map.get(c.id), qty: c.qty }))
}
const save = async (user, cart) => must(await db.from('users').update({ cart }).eq('id', user.id))

r.get('/', async (req, res) => res.json(await view(req.user.cart || [])))

r.post('/', async (req, res) => {
  const id = Number(req.body.productId)
  const qty = Math.max(1, parseInt(req.body.qty) || 1)
  const p = must(await db.from('products').select('id,stock').eq('id', id).maybeSingle())
  if (!p) return res.status(404).json({ error: 'Товар не найден' })
  if (p.stock <= 0) return res.status(400).json({ error: 'Товара нет в наличии' })
  const cart = [...(req.user.cart || [])]
  const item = cart.find((c) => c.id === id)
  if (item) item.qty = Math.min(item.qty + qty, p.stock)
  else cart.push({ id, qty: Math.min(qty, p.stock) })
  await save(req.user, cart)
  res.json(await view(cart))
})

r.put('/:id', async (req, res) => {
  const id = Number(req.params.id)
  const qty = parseInt(req.body.qty) || 1
  const p = must(await db.from('products').select('stock').eq('id', id).maybeSingle())
  const cart = (req.user.cart || []).map((c) => (c.id === id ? { id, qty: Math.max(1, Math.min(qty, p?.stock || 1)) } : c))
  await save(req.user, cart)
  res.json(await view(cart))
})

r.delete('/:id', async (req, res) => {
  const id = Number(req.params.id)
  const cart = (req.user.cart || []).filter((c) => c.id !== id)
  await save(req.user, cart)
  res.json(await view(cart))
})

export default r
