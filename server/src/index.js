import 'dotenv/config'
import 'express-async-errors'
import express from 'express'
import cors from 'cors'
import authRoutes from './routes/auth.js'
import productRoutes from './routes/products.js'
import cartRoutes from './routes/cart.js'
import orderRoutes from './routes/orders.js'
import adminRoutes from './routes/admin.js'

if (!process.env.JWT_SECRET) {
  console.error('❌ Укажите JWT_SECRET в server/.env')
  process.exit(1)
}

const app = express()
const origins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map((s) => s.trim())
app.use(cors({ origin: (o, cb) => cb(null, !o || origins.includes(o)) }))
app.use(express.json({ limit: '1mb' }))

app.get('/api/health', (_req, res) => res.json({ ok: true }))
app.use('/api/auth', authRoutes)
app.use('/api/products', productRoutes)
app.use('/api/cart', cartRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api', (_req, res) => res.status(404).json({ error: 'Маршрут не найден' }))

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: 'Внутренняя ошибка сервера' })
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => console.log(`✅ APEX API запущен: http://localhost:${PORT}/api`))
