// Axios instance — centralized API client
import axios from 'axios'

const api = axios.create({
  baseURL: '/api', // Handled by Vite proxy in dev
  headers: {
    'Content-Type': 'application/json',
  },
})

export default api
