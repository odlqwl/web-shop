import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) {
  console.error('❌ Заполните SUPABASE_URL и SUPABASE_SERVICE_KEY в файле server/.env')
  process.exit(1)
}

export const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, {
  auth: { persistSession: false },
})

// Возвращает data или бросает ошибку Supabase
export function must({ data, error }) {
  if (error) throw new Error(error.message)
  return data
}

export const str = (v) => String(v ?? '').trim()
