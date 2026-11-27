import api from './api'

export const chat = (query, language = 'English', originalQuery = '') =>
  api.post('/chat', { query, original_query: originalQuery, language }).then((r) => r.data)

export const translateText = (text, language) =>
  api.post('/translate_text', { text, language }).then((r) => r.data)

export const translateTexts = (texts, language) =>
  api.post('/translate_texts', { texts, language }).then((r) => r.data)

export const getWeather = (language, coordinates) =>
  api.get('/weather', {
    params: {
      language,
      ...(coordinates || {}),
    },
  }).then((r) => r.data)

export const placeDetails = (place, category = '', language = 'English') =>
  api.get('/details', { params: { place, category, language } }).then((r) => r.data)

const transportCache = new Map()
const transportRequests = new Map()
const TRANSPORT_CACHE_TTL_MS = 2 * 60 * 1000

export const transport = (place, language = 'English') => {
  const key = `${language}:${place.trim().toLocaleLowerCase()}`
  const cached = transportCache.get(key)
  if (cached && cached.expiresAt > Date.now()) return Promise.resolve(cached.data)
  if (transportRequests.has(key)) return transportRequests.get(key)

  const request = api.get('/transport', {
    params: { place, language },
    timeout: 15000,
  }).then((response) => {
    const data = response.data
    if (!data.error) transportCache.set(key, { data, expiresAt: Date.now() + TRANSPORT_CACHE_TTL_MS })
    return data
  }).finally(() => {
    transportRequests.delete(key)
  })

  transportRequests.set(key, request)
  return request
}

export const walking = (place, language = 'English') =>
  api.get('/walking', { params: { place, language } }).then((r) => r.data)

export const register = (username, password) =>
  api.post('/auth/register', { username, password }).then((r) => r.data)

export const login = (username, password) =>
  api.post('/auth/login', { username, password }).then((r) => r.data)

export const getHistory = (username, language = 'English') =>
  api.get(`/history/${encodeURIComponent(username)}`, { params: { language } }).then((r) => r.data)

export const saveHistory = (username, history) =>
  api.post(`/history/${encodeURIComponent(username)}`, { history }).then((r) => r.data)

export const getReviews = (placeName, language = 'English') =>
  api.get('/reviews', { params: { place_name: placeName, language } }).then((r) => r.data)

export const addReview = (payload) =>
  api.post('/reviews', payload).then((r) => r.data)

export const topRatedPlaces = (limit = 10, language = 'English') =>
  api.get('/top-rated-places', { params: { limit, language } }).then((r) => r.data)
