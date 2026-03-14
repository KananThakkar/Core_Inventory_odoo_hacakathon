// Dashboard Context — centralized state management for all dashboard data
import { createContext, useContext, useReducer, useCallback } from 'react'
import * as inventoryApi from '../services/inventoryApi'

const DashboardContext = createContext(null)

const initialState = {
  // KPIs
  summary: { totalProducts: 0, lowStockCount: 0, pendingReceipts: 0, pendingDeliveries: 0, scheduledTransfers: 0, alerts: [] },
  // Data lists
  products: [],
  warehouses: [],
  locations: [],
  categories: [],
  uom: [],
  operations: [],
  analytics: { stockTrend: [], warehouseDistribution: [], incomingVsOutgoing: { incoming: 0, outgoing: 0 } },
  moveHistory: { moves: [], total: 0 },
  // Filters
  filters: { type: '', status: '', warehouse_id: '', category_id: '', sku: '' },
  // UI state
  loading: {},
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_SUMMARY': return { ...state, summary: action.payload }
    case 'SET_PRODUCTS': return { ...state, products: action.payload }
    case 'SET_WAREHOUSES': return { ...state, warehouses: action.payload }
    case 'SET_LOCATIONS': return { ...state, locations: action.payload }
    case 'SET_CATEGORIES': return { ...state, categories: action.payload }
    case 'SET_UOM': return { ...state, uom: action.payload }
    case 'SET_OPERATIONS': return { ...state, operations: action.payload }
    case 'SET_ANALYTICS': return { ...state, analytics: action.payload }
    case 'SET_MOVE_HISTORY': return { ...state, moveHistory: action.payload }
    case 'SET_FILTERS': return { ...state, filters: { ...state.filters, ...action.payload } }
    case 'SET_LOADING': return { ...state, loading: { ...state.loading, ...action.payload } }
    default: return state
  }
}

export function DashboardProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  const loadSummary = useCallback(async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: { summary: true } })
      const { data } = await inventoryApi.fetchDashboardSummary()
      dispatch({ type: 'SET_SUMMARY', payload: data })
    } catch (e) { console.error('Failed to load summary:', e) }
    finally { dispatch({ type: 'SET_LOADING', payload: { summary: false } }) }
  }, [])

  const loadProducts = useCallback(async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: { products: true } })
      const { data } = await inventoryApi.fetchProducts()
      dispatch({ type: 'SET_PRODUCTS', payload: data })
    } catch (e) { console.error('Failed to load products:', e) }
    finally { dispatch({ type: 'SET_LOADING', payload: { products: false } }) }
  }, [])

  const loadWarehouses = useCallback(async () => {
    try {
      const { data } = await inventoryApi.fetchWarehouses()
      dispatch({ type: 'SET_WAREHOUSES', payload: data })
    } catch (e) { console.error('Failed to load warehouses:', e) }
  }, [])

  const loadLocations = useCallback(async (params) => {
    try {
      const { data } = await inventoryApi.fetchLocations(params)
      dispatch({ type: 'SET_LOCATIONS', payload: data })
    } catch (e) { console.error('Failed to load locations:', e) }
  }, [])

  const loadCategories = useCallback(async () => {
    try {
      const { data } = await inventoryApi.fetchCategories()
      dispatch({ type: 'SET_CATEGORIES', payload: data })
    } catch (e) { console.error('Failed to load categories:', e) }
  }, [])

  const loadUom = useCallback(async () => {
    try {
      const { data } = await inventoryApi.fetchUom()
      dispatch({ type: 'SET_UOM', payload: data })
    } catch (e) { console.error('Failed to load UOM:', e) }
  }, [])

  const loadOperations = useCallback(async (params) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: { operations: true } })
      const { data } = await inventoryApi.fetchDashboardOperations(params || state.filters)
      dispatch({ type: 'SET_OPERATIONS', payload: data.operations || [] })
    } catch (e) { console.error('Failed to load operations:', e) }
    finally { dispatch({ type: 'SET_LOADING', payload: { operations: false } }) }
  }, [state.filters])

  const loadAnalytics = useCallback(async () => {
    try {
      const { data } = await inventoryApi.fetchDashboardAnalytics()
      dispatch({ type: 'SET_ANALYTICS', payload: data })
    } catch (e) { console.error('Failed to load analytics:', e) }
  }, [])

  const loadMoveHistory = useCallback(async (params) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: { moveHistory: true } })
      const { data } = await inventoryApi.fetchMoveHistory(params)
      dispatch({ type: 'SET_MOVE_HISTORY', payload: data })
    } catch (e) { console.error('Failed to load move history:', e) }
    finally { dispatch({ type: 'SET_LOADING', payload: { moveHistory: false } }) }
  }, [])

  const setFilters = useCallback((newFilters) => {
    dispatch({ type: 'SET_FILTERS', payload: newFilters })
  }, [])

  // Refresh all dashboard data
  const refreshDashboard = useCallback(async () => {
    await Promise.all([loadSummary(), loadOperations(), loadAnalytics()])
  }, [loadSummary, loadOperations, loadAnalytics])

  const value = {
    ...state,
    dispatch,
    loadSummary,
    loadProducts,
    loadWarehouses,
    loadLocations,
    loadCategories,
    loadUom,
    loadOperations,
    loadAnalytics,
    loadMoveHistory,
    setFilters,
    refreshDashboard,
  }

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  )
}

export function useDashboard() {
  const context = useContext(DashboardContext)
  if (!context) throw new Error('useDashboard must be used within DashboardProvider')
  return context
}
