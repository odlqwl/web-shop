const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('apex_token')
  let res
  try {
    res = await fetch(BASE + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('Сервер недоступен. Убедитесь, что backend запущен.')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const e = new Error(data.error || 'Ошибка запроса')
    e.status = res.status
    throw e
  }
  return data
}

// Путь к картинке: внешние ссылки как есть, локальные — от корня сайта
export const img = (u) =>
  !u ? '' : /^(https?:|data:)/.test(u) ? u : import.meta.env.BASE_URL + u.replace(/^\//, '')

export const money = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(Number(n) || 0)

// Если фото не загрузилось — показываем заглушку
export const fallback = (e) => {
  e.target.onerror = null
  e.target.src = img('img/placeholder.svg')
}
export const stars = (r) => '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r))
