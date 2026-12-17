import jwt from 'jsonwebtoken'
import { db } from './db.js'

export const sign = (u) => jwt.sign({ id: u.id }, process.env.JWT_SECRET, { expiresIn: '7d' })

export async function auth(req, res, next) {
  const h = req.headers.authorization || ''
  const token = h.startsWith('Bearer ') ? h.slice(7) : null
  if (!token) return res.status(401).json({ error: 'Требуется авторизация' })
  try {
    const { id } = jwt.verify(token, process.env.JWT_SECRET)
    const { data } = await db.from('users').select('*').eq('id', id).maybeSingle()
    if (!data) return res.status(401).json({ error: 'Пользователь не найден' })
    req.user = data
    next()
  } catch {
    res.status(401).json({ error: 'Сессия истекла, войдите снова' })
  }
}

export const admin = (req, res, next) =>
  req.user?.role === 'admin' ? next() : res.status(403).json({ error: 'Доступ запрещён' })

export const publicUser = ({ password, cart, ...u }) => u
