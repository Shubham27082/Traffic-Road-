import axios from 'axios'

// 10.0.2.2 = localhost from Android emulator
const BASE_URL = 'http://10.0.2.2:5000/api'

const api = axios.create({ baseURL: BASE_URL, timeout: 8000 })

export const getLocations   = ()           => api.get('/locations')
export const getRoute       = (src, dst)   => api.get(`/route?source=${src}&destination=${dst}`)
export const getAlternatives= (src, dst)   => api.get(`/routes/alternatives?source=${src}&destination=${dst}&k=3`)
export const getTraffic     = ()           => api.get('/traffic/current')

export default api
