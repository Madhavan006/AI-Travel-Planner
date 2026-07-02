import React, { Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from '@/contexts/AuthContext'
import { ThemeProvider } from '@/contexts/ThemeContext'
import { useAuth } from '@/hooks/useAuth'
import { ErrorBoundary } from '@/components/ErrorBoundary'

const LoginPage = React.lazy(() => import('@/pages/LoginPage'))
const SignupPage = React.lazy(() => import('@/pages/SignupPage'))
const DashboardPage = React.lazy(() => import('@/pages/DashboardPage'))
const TripsPage = React.lazy(() => import('@/pages/TripsPage'))
const CreateTripPage = React.lazy(() => import('@/pages/CreateTripPage'))
const TripDetailPage = React.lazy(() => import('@/pages/TripDetailPage'))
const ItineraryPage = React.lazy(() => import('@/pages/ItineraryPage'))
const ExpensesPage = React.lazy(() => import('@/pages/ExpensesPage'))
const RoutePlannerPage = React.lazy(() => import('@/pages/RoutePlannerPage'))
const WeatherPage = React.lazy(() => import('@/pages/WeatherPage'))
const BuddiesPage = React.lazy(() => import('@/pages/BuddiesPage'))
const PackingPage = React.lazy(() => import('@/pages/PackingPage'))
const CarbonPage = React.lazy(() => import('@/pages/CarbonPage'))
const HiddenGemsPage = React.lazy(() => import('@/pages/HiddenGemsPage'))
const ProfilePage = React.lazy(() => import('@/pages/ProfilePage'))
const AdminPage = React.lazy(() => import('@/pages/AdminPage'))
const NotFoundPage = React.lazy(() => import('@/pages/NotFoundPage'))

function Loading() {
  return (
    <div className="flex h-screen items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>
  )
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" replace />
  if (!user.isAdmin) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}

function HomeRedirect() {
  const { user, loading } = useAuth()
  if (loading) return <Loading />
  if (user) return <Navigate to="/dashboard" replace />
  return <Navigate to="/login" replace />
}

function AppContent() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <ErrorBoundary><DashboardPage /></ErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route
          path="/trips"
          element={
            <ProtectedRoute>
              <ErrorBoundary><TripsPage /></ErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route
          path="/trips/new"
          element={
            <ProtectedRoute>
              <ErrorBoundary><CreateTripPage /></ErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route
          path="/trips/:id"
          element={
            <ProtectedRoute>
              <ErrorBoundary><TripDetailPage /></ErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route
          path="/itinerary/:tripId"
          element={
            <ProtectedRoute>
              <ErrorBoundary><ItineraryPage /></ErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route
          path="/expenses/:tripId"
          element={
            <ProtectedRoute>
              <ErrorBoundary><ExpensesPage /></ErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route
          path="/routes/:tripId"
          element={
            <ProtectedRoute>
              <ErrorBoundary><RoutePlannerPage /></ErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route
          path="/weather/:tripId"
          element={
            <ProtectedRoute>
              <ErrorBoundary><WeatherPage /></ErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route
          path="/buddies"
          element={
            <ProtectedRoute>
              <ErrorBoundary><BuddiesPage /></ErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route
          path="/packing/:tripId"
          element={
            <ProtectedRoute>
              <ErrorBoundary><PackingPage /></ErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route
          path="/carbon/:tripId"
          element={
            <ProtectedRoute>
              <ErrorBoundary><CarbonPage /></ErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route
          path="/hidden-gems"
          element={
            <ProtectedRoute>
              <ErrorBoundary><HiddenGemsPage /></ErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ErrorBoundary><ProfilePage /></ErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <ErrorBoundary><AdminPage /></ErrorBoundary>
            </AdminRoute>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  )
}
