import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { db, must, str } from '../db.js'
import { sign, auth, publicUser } from '../middleware.js'

const r = Router()
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE = /^[+\d\s()-]{0,20}$/

r.post('/register', async (req, res) => {
  const email = str(req.body.email).toLowerCase()
  const password = String(req.body.password ?? '')
  if (!EMAIL.test(email)) return res.status(400).json({ error: 'Введите корректный email' })
  if (password.length < 6) return res.status(400).json({ error: 'Пароль должен быть не короче 6 символов' })

  const exists = must(await db.from('users').select('id').eq('email', email).maybeSingle())
  if (exists) return res.status(409).json({ error: 'Пользователь с таким email уже зарегистрирован' })

  const role = email === (process.env.ADMIN_EMAIL || '').trim().toLowerCase() ? 'admin' : 'user'
  const user = must(
    await db
      .from('users')
      .insert({ email, password: await bcrypt.hash(password, 10), name: str(req.body.name) || email.split('@')[0], role })
      .select()
      .single()
  )
  res.status(201).json({ token: sign(user), user: publicUser(user) })
})

r.post('/login', async (req, res) => {
  const email = str(req.body.email).toLowerCase()
  const password = String(req.body.password ?? '')
  const user = must(await db.from('users').select('*').eq('email', email).maybeSingle())
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'Неверный email или пароль' })
  }
  res.json({ token: sign(user), user: publicUser(user) })
})

r.get('/me', auth, (req, res) => res.json(publicUser(req.user)))

r.put('/me', auth, async (req, res) => {
  const name = str(req.body.name)
  const phone = str(req.body.phone)
  if (!name) return res.status(400).json({ error: 'Укажите имя' })
  if (!PHONE.test(phone)) return res.status(400).json({ error: 'Некорректный номер телефона' })
  const user = must(
    await db.from('users').update({ name, phone, avatar: str(req.body.avatar) }).eq('id', req.user.id).select().single()
  )
  res.json(publicUser(user))
})

export default r
