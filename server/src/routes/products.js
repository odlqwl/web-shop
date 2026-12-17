import { Router } from 'express'
import { db, must, str } from '../db.js'
import { auth, admin } from '../middleware.js'

const r = Router()

const SORTS = {
  name: ['name', true],
  name_desc: ['name', false],
  price_asc: ['price', true],
  price_desc: ['price', false],
  rating: ['rating', false],
  new: ['id', false],
}

// Список товаров: поиск, фильтры, сортировка
r.get('/', async (req, res) => {
  const { search, category, sport, brand, minPrice, maxPrice, sort = 'name', limit } = req.query
  let q = db.from('products').select('*')
  if (search) {
    const s = String(search).replace(/[,()%*]/g, ' ').trim()
    if (s) q = q.or(`name.ilike.%${s}%,brand.ilike.%${s}%,description.ilike.%${s}%`)
  }
  if (category) q = q.eq('category', String(category))
  if (sport) q = q.eq('sport', String(sport))
  if (brand) q = q.in('brand', String(brand).split(','))
  if (minPrice) q = q.gte('price', Number(minPrice))
  if (maxPrice) q = q.lte('price', Number(maxPrice))
  const [col, asc] = SORTS[sort] || SORTS.name
  q = q.order(col, { ascending: asc })
  if (limit) q = q.limit(Math.min(Number(limit) || 50, 100))
  res.json(must(await q))
})

// Данные для фильтров
r.get('/meta', async (_req, res) => {
  const rows = must(await db.from('products').select('brand,category,sport,price'))
  const uniq = (k) => [...new Set(rows.map((x) => x[k]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ru'))
  const prices = rows.map((x) => Number(x.price))
  res.json({
    brands: uniq('brand'),
    categories: uniq('category'),
    sports: uniq('sport'),
    minPrice: prices.length ? Math.min(...prices) : 0,
    maxPrice: prices.length ? Math.max(...prices) : 0,
  })
})

r.get('/:id', async (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id)) return res.status(404).json({ error: 'Товар не найден' })
  const p = must(await db.from('products').select('*').eq('id', id).maybeSingle())
  if (!p) return res.status(404).json({ error: 'Товар не найден' })
  res.json(p)
})

// ---- Управление товарами (только админ) ----
const pick = (b) => ({
  name: str(b.name),
  brand: str(b.brand),
  price: Number(b.price),
  category: str(b.category),
  sport: str(b.sport),
  image: str(b.image),
  description: str(b.description),
  stock: Math.max(0, parseInt(b.stock) || 0),
  rating: Math.min(5, Math.max(0, Number(b.rating) || 4.5)),
})
const check = (p) => {
  if (!p.name || !p.brand || !p.category) return 'Заполните название, бренд и категорию'
  if (!(p.price >= 0)) return 'Укажите корректную цену'
  return null
}

r.post('/', auth, admin, async (req, res) => {
  const p = pick(req.body)
  const err = check(p)
  if (err) return res.status(400).json({ error: err })
  res.status(201).json(must(await db.from('products').insert(p).select().single()))
})

r.put('/:id', auth, admin, async (req, res) => {
  const p = pick(req.body)
  const err = check(p)
  if (err) return res.status(400).json({ error: err })
  res.json(must(await db.from('products').update(p).eq('id', Number(req.params.id)).select().single()))
})

r.delete('/:id', auth, admin, async (req, res) => {
  must(await db.from('products').delete().eq('id', Number(req.params.id)))
  res.json({ ok: true })
})

export default r
