// Inventory API service — all backend API calls for dashboard modules
import api from './api'

// ─── Dashboard ──────────────────────────────────────────────────────────────
export const fetchDashboardSummary = () => api.get('/dashboard/summary')
export const fetchDashboardOperations = (params) => api.get('/dashboard/operations', { params })
export const fetchDashboardAnalytics = () => api.get('/dashboard/analytics')

// ─── Products ───────────────────────────────────────────────────────────────
export const fetchProducts = () => api.get('/products')
export const fetchProduct = (id) => api.get(`/products/${id}`)
export const createProduct = (data) => api.post('/products', data)
export const updateProduct = (id, data) => api.put(`/products/${id}`, data)
export const deleteProduct = (id) => api.delete(`/products/${id}`)

// ─── Warehouses ─────────────────────────────────────────────────────────────
export const fetchWarehouses = () => api.get('/warehouses')
export const createWarehouse = (data) => api.post('/warehouses', data)
export const updateWarehouse = (id, data) => api.put(`/warehouses/${id}`, data)
export const deleteWarehouse = (id) => api.delete(`/warehouses/${id}`)

// ─── Locations ──────────────────────────────────────────────────────────────
export const fetchLocations = (params) => api.get('/warehouses/locations', { params })

// ─── Categories ─────────────────────────────────────────────────────────────
export const fetchCategories = () => api.get('/categories')
export const createCategory = (data) => api.post('/categories', data)

// ─── UOM ────────────────────────────────────────────────────────────────────
export const fetchUom = () => api.get('/uom')
export const createUom = (data) => api.post('/uom', data)

// ─── Inventory Operations ───────────────────────────────────────────────────
export const fetchOperations = (params) => api.get('/inventory', { params })
export const fetchOperation = (id) => api.get(`/inventory/${id}`)

// Receipts
export const createReceipt = (data) => api.post('/inventory/receipts', data)
export const validateReceipt = (id) => api.post(`/inventory/receipts/${id}/validate`)

// Deliveries
export const createDelivery = (data) => api.post('/inventory/deliveries', data)
export const validateDelivery = (id) => api.post(`/inventory/deliveries/${id}/validate`)

// Transfers
export const createTransfer = (data) => api.post('/inventory/transfers', data)
export const validateTransfer = (id) => api.post(`/inventory/transfers/${id}/validate`)

// Adjustments
export const createAdjustment = (data) => api.post('/inventory/adjustments', data)

// Cancel
export const cancelOperation = (id) => api.post(`/inventory/${id}/cancel`)

// ─── Ledger / Move History ──────────────────────────────────────────────────
export const fetchMoveHistory = (params) => api.get('/ledger/moves', { params })
