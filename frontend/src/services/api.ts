import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && !err.config?.url?.includes('/auth/')) {
      localStorage.removeItem('authToken')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// Auth
export const signup = (data: any) => api.post('/auth/signup', data).then(r => r.data)
export const login = (data: any) => api.post('/auth/login', data).then(r => r.data)
export const getMe = () => api.get('/auth/me').then(r => r.data)
export const updateProfile = (data: any) => api.put('/auth/profile', data).then(r => r.data)
export const refreshToken = (token: string) => api.post('/auth/refresh', { refresh_token: token }).then(r => r.data)

// Trips
export const getTrips = (params?: any) => api.get('/trips', { params }).then(r => r.data)
export const getTrip = (id: string) => api.get(`/trips/${id}`).then(r => r.data)
export const createTrip = (data: any) => api.post('/trips', data).then(r => r.data)
export const updateTrip = (id: string, data: any) => api.put(`/trips/${id}`, data).then(r => r.data)
export const deleteTrip = (id: string) => api.delete(`/trips/${id}`).then(r => r.data)
export const getUpcomingTrips = () => api.get('/trips/upcoming').then(r => r.data)

// Itinerary
export const generateItinerary = (tripId: string, data?: any) => api.post(`/trips/${tripId}/itinerary/generate`, data).then(r => r.data)
export const getItinerary = (tripId: string) => api.get(`/trips/${tripId}/itinerary`).then(r => r.data)
export const updateDayPlan = (tripId: string, dayId: string, data: any) => api.put(`/trips/${tripId}/itinerary/${dayId}`, data).then(r => r.data)
export const saveItinerary = (tripId: string, data: any) => api.post(`/trips/${tripId}/itinerary/save`, data).then(r => r.data)
export const reorderActivities = (id: string, data: any) => api.put(`/itinerary/${id}/reorder`, data).then(r => r.data)

// Expenses
export const getExpenses = (tripId: string, params?: any) => api.get(`/trips/${tripId}/expenses`, { params }).then(r => r.data)
export const addExpense = (tripId: string, data: any) => api.post(`/trips/${tripId}/expenses`, data).then(r => r.data)
export const updateExpense = (id: string, data: any) => api.put(`/expenses/${id}`, data).then(r => r.data)
export const deleteExpense = (id: string) => api.delete(`/expenses/${id}`).then(r => r.data)
export const getExpenseSummary = (tripId: string) => api.get(`/trips/${tripId}/expenses/summary`).then(r => r.data)
export const compareExpenses = (tripId: string) => api.post(`/trips/${tripId}/expenses/compare`).then(r => r.data)

// Places
export const searchPlaces = (params?: any) => api.get('/places', { params }).then(r => r.data)
export const getPlace = (id: string) => api.get(`/places/${id}`).then(r => r.data)
export const getHiddenGems = (params?: any) => api.get('/places/hidden-gems', { params }).then(r => r.data)
export const getNearbyPlaces = (params?: any) => api.post('/places/nearby', params).then(r => r.data)
export const getPlacesByCategory = (category: string) => api.get(`/places/category/${category}`).then(r => r.data)

// Routes
export const optimizeRoute = (tripId: string, data: any) => api.post(`/trips/${tripId}/routes/optimize`, data).then(r => r.data)
export const getDirections = (data: any) => api.post('/routes/directions', data).then(r => r.data)
export const getRouteAlternatives = (data: any) => api.get('/routes/alternatives', { params: data }).then(r => r.data)

// Weather
export const getForecast = (params?: any) => api.get('/weather/forecast', { params }).then(r => r.data)
export const adjustItineraryForWeather = (data: any) => api.post('/weather/adjust-itinerary', data).then(r => r.data)

// Buddies
export const findMatches = () => api.get('/buddies/match').then(r => r.data)
export const sendRequest = (userId: string) => api.post('/buddies/request', { userId }).then(r => r.data)
export const respondToRequest = (id: string, status: string) => api.put(`/buddies/${id}/respond`, { status }).then(r => r.data)
export const getMyMatches = () => api.get('/buddies/matches').then(r => r.data)

// Packing
export const generatePackingList = (tripId: string) => api.post(`/trips/${tripId}/packing/generate`).then(r => r.data)
export const getPackingList = (tripId: string) => api.get(`/trips/${tripId}/packing`).then(r => r.data)
export const updatePackingItem = (id: string, data: any) => api.put(`/packing/${id}/item`, data).then(r => r.data)

// Carbon
export const calculateFootprint = (tripId: string) => api.post(`/trips/${tripId}/carbon/calculate`).then(r => r.data)
export const getFootprint = (tripId: string) => api.get(`/trips/${tripId}/carbon`).then(r => r.data)
export const getEcoAlternatives = (tripId: string) => api.get(`/trips/${tripId}/carbon/alternatives`).then(r => r.data)

// Dashboard
export const getDashboard = () => api.get('/dashboard').then(r => r.data)
export const getBudgetOverview = (tripId?: string) => api.get('/dashboard/budget', { params: { tripId } }).then(r => r.data)
export const getExpenseAnalytics = (tripId?: string) => api.get('/dashboard/analytics', { params: { tripId } }).then(r => r.data)
export const getRecommendations = (tripId?: string) => api.get('/dashboard/recommendations', { params: { tripId } }).then(r => r.data)

// AI
export const getAiRecommendation = (data: {
  destination: string
  budget: number
  duration: number
  travel_style?: string
}) => api.post('/ai/recommendation', data).then(r => r.data)

// Admin
export const getUsers = (params?: any) => api.get('/admin/users', { params }).then(r => r.data)
export const updateUser = (id: string, data: any) => api.put(`/admin/users/${id}`, data).then(r => r.data)
export const deleteUser = (id: string) => api.delete(`/admin/users/${id}`).then(r => r.data)
export const getPlaces = (params?: any) => api.get('/admin/places', { params }).then(r => r.data)
export const addPlace = (data: any) => api.post('/admin/places', data).then(r => r.data)
export const updatePlace = (id: string, data: any) => api.put(`/admin/places/${id}`, data).then(r => r.data)
export const deletePlace = (id: string) => api.delete(`/admin/places/${id}`).then(r => r.data)
export const getAdminAnalytics = () => api.get('/admin/analytics').then(r => r.data)

export const authApi = { signup, login, getMe, updateProfile, refreshToken }
export const tripsApi = { getTrips, getTrip, createTrip, updateTrip, deleteTrip, getUpcomingTrips }
export const itineraryApi = { generateItinerary, getItinerary, updateDayPlan, saveItinerary, reorderActivities }
export const expensesApi = { getExpenses, addExpense, updateExpense, deleteExpense, getExpenseSummary, compareExpenses }
export const placesApi = { searchPlaces, getPlace, getHiddenGems, getNearbyPlaces, getPlacesByCategory }
export const routesApi = { optimizeRoute, getDirections, getRouteAlternatives }
export const weatherApi = { getForecast, adjustItineraryForWeather }
export const buddiesApi = { findMatches, sendRequest, respondToRequest, getMyMatches }
export const packingApi = { generatePackingList, getPackingList, updatePackingItem }
export const carbonApi = { calculateFootprint, getFootprint, getEcoAlternatives }
export const dashboardApi = { getDashboard, getBudgetOverview, getExpenseAnalytics, getRecommendations }
export const adminApi = { getUsers, updateUser, deleteUser, getPlaces, addPlace, updatePlace, deletePlace, getAdminAnalytics }
export const aiApi = { getAiRecommendation }

export default api
