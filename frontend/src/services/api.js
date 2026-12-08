const base = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1').replace(/\/$/, '')

export async function api(path, { method = 'GET', token, body, signal } = {}) {
  const headers = {}
  if (token) headers.Authorization = 'Bearer ' + token
  if (body) headers['Content-Type'] = 'application/json'
  const response = await fetch(base + path, { method, headers, body: JSON.stringify(body), signal })
  const data = await response.json()
  if (!response.ok) throw Object.assign(new Error(data.message || 'Request failed.'), { status: response.status })
  return data
}
