import { Router } from 'express'
import { db, must } from '../db.js'
import { auth, admin } from '../middleware.js'

const r = Router()
r.use(auth, admin)

const STATUSES = ['new', 'processing', 'shipped', 'done', 'cancelled']

r.get('/orders', async (_req, res) => {
  res.json(must(await db.from('orders').select('*, users(email,name)').order('id', { ascending: false })))
})

r.patch('/orders/:id', async (req, res) => {
  if (!STATUSES.includes(req.body.status)) return res.status(400).json({ error: 'Неизвестный статус' })
  res.json(must(await db.from('orders').update({ status: req.body.status }).eq('id', Number(req.params.id)).select().single()))
})

r.get('/users', async (_req, res) => {
  res.json(must(await db.from('users').select('id,email,name,phone,role,created_at').order('created_at', { ascending: false })))
})

r.patch('/users/:id', async (req, res) => {
  if (!['user', 'admin'].includes(req.body.role)) return res.status(400).json({ error: 'Неизвестная роль' })
  if (req.params.id === req.user.id) return res.status(400).json({ error: 'Нельзя изменить собственную роль' })
  res.json(must(await db.from('users').update({ role: req.body.role }).eq('id', req.params.id).select('id,email,name,phone,role,created_at').single()))
})

export default r
