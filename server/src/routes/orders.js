import { Router } from 'express'
import { db, must, str } from '../db.js'
import { auth } from '../middleware.js'

const r = Router()
r.use(auth)

// Мои заказы
r.get('/', async (req, res) => {
  res.json(must(await db.from('orders').select('*').eq('user_id', req.user.id).order('id', { ascending: false })))
})

// Создание заказа из корзины
r.post('/', async (req, res) => {
  const b = req.body
  const f = { name: str(b.name), phone: str(b.phone), city: str(b.city), street: str(b.street), house: str(b.house), apartment: str(b.apartment) }
  if (!f.name || !f.phone || !f.city || !f.street || !f.house) {
    return res.status(400).json({ error: 'Заполните контактные данные и адрес доставки' })
  }
  if (!['card', 'cash'].includes(b.payment)) return res.status(400).json({ error: 'Выберите способ оплаты' })

  const cart = req.user.cart || []
  if (!cart.length) return res.status(400).json({ error: 'Корзина пуста' })

  const prods = must(await db.from('products').select('*').in('id', cart.map((c) => c.id)))
  const map = new Map(prods.map((p) => [p.id, p]))
  const items = []
  for (const c of cart) {
    const p = map.get(c.id)
    if (!p) continue
    if (p.stock < c.qty) {
      return res.status(400).json({ error: `Товара «${p.name}» недостаточно на складе (осталось ${p.stock})` })
    }
    items.push({ id: p.id, name: p.name, brand: p.brand, price: Number(p.price), qty: c.qty, image: p.image })
  }
  if (!items.length) return res.status(400).json({ error: 'Корзина пуста' })

  const total = items.reduce((s, i) => s + i.price * i.qty, 0)
  const order = must(
    await db.from('orders').insert({ user_id: req.user.id, items, total, ...f, payment: b.payment }).select().single()
  )
  for (const i of items) {
    await db.from('products').update({ stock: map.get(i.id).stock - i.qty }).eq('id', i.id)
  }
  await db.from('users').update({ cart: [] }).eq('id', req.user.id)
  res.status(201).json(order)
})

export default r
