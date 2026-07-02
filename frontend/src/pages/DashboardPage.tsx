import { useState, useEffect, useMemo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { tripsApi, dashboardApi } from '@/services/api'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import UpcomingTrips from '@/components/dashboard/UpcomingTrips'
import BudgetOverview from '@/components/dashboard/BudgetOverview'
import ExpenseAnalytics from '@/components/dashboard/ExpenseAnalytics'
import AIRecommendations from '@/components/dashboard/AIRecommendations'
import {
  Sparkles, PlusCircle, Plane, TrendingUp, Wallet, Luggage, RefreshCw, MapPin,
} from 'lucide-react'
import type { BudgetOverview as BudgetOverviewType, ExpenseAnalytics as ExpenseAnalyticsType, AIRecommendation, Trip } from '@/types'
import { listenToUpdates } from '@/utils/dataStore'
import { useQuery, useQueryClient } from '@tanstack/react-query'

const RECS_CACHE_KEY = 'travelplanner_recommendations'
const RECS_CACHE_TIME = 5 * 60 * 1000

function getCachedRecs(): { data: AIRecommendation[]; timestamp: number } | null {
  try {
    const raw = localStorage.getItem(RECS_CACHE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return null
}

function setCachedRecs(recs: AIRecommendation[]) {
  localStorage.setItem(RECS_CACHE_KEY, JSON.stringify({ data: recs, timestamp: Date.now() }))
}

export default function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [refreshKey, setRefreshKey] = useState(0)
  const [recsLoading, setRecsLoading] = useState(false)
  const [recsError, setRecsError] = useState(false)
  const [recs, setRecs] = useState<AIRecommendation[]>(() => {
    const cached = getCachedRecs()
    if (cached && Date.now() - cached.timestamp < RECS_CACHE_TIME) return cached.data
    return []
  })

  useEffect(() => {
    const unsub = listenToUpdates(() => setRefreshKey(k => k + 1))
    return unsub
  }, [])

  const { data: tripsData, isLoading: isTripsLoading } = useQuery({
    queryKey: ['upcoming-trips'],
    queryFn: () => tripsApi.getUpcomingTrips(),
  })

  const { data: allTripsData } = useQuery({
    queryKey: ['trips'],
    queryFn: () => tripsApi.getTrips(),
  })

  const allTrips: Trip[] = useMemo(() => {
    const raw = allTripsData?.trips || allTripsData?.data?.trips || (Array.isArray(allTripsData) ? allTripsData : [])
    return raw
  }, [allTripsData])

  const trips = Array.isArray(tripsData) ? tripsData : []
  const latestTrip = trips[0]
  const totalBudget = useMemo(() => allTrips.reduce((sum: number, t: Trip) => sum + (t.budget || 0), 0), [allTrips])

  const fetchRecs = useCallback(async (force = false) => {
    if (!force) {
      const cached = getCachedRecs()
      if (cached && Date.now() - cached.timestamp < RECS_CACHE_TIME) {
        setRecs(cached.data)
        return
      }
    }
    if (!latestTrip?.id) {
      setRecs([])
      return
    }
    setRecsLoading(true)
    setRecsError(false)
    try {
      const data = await dashboardApi.getRecommendations(latestTrip.id)
      const list = Array.isArray(data) ? data : []
      setRecs(list)
      setCachedRecs(list)
    } catch {
      setRecsError(true)
      setRecs([])
    } finally {
      setRecsLoading(false)
    }
  }, [latestTrip])

  useEffect(() => {
    fetchRecs()
  }, [fetchRecs, refreshKey])

  const { budget, analytics } = useMemo(() => {
    let raw: any[] = []
    try {
      raw = JSON.parse(localStorage.getItem('travelplanner_expenses') || '[]')
    } catch { raw = [] }

    const totalSpent = raw.reduce((s: number, e: any) => s + (e.amount || 0), 0)
    const byCat: Record<string, number> = {}
    raw.forEach((e: any) => {
      byCat[e.category] = (byCat[e.category] || 0) + (e.amount || 0)
    })

    const highestCategory = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0]?.[0] || ''
    const remaining = Math.max(0, totalBudget - totalSpent)
    const percentage_used = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0

    const budgetData: BudgetOverviewType = {
      total_budget: totalBudget,
      total_spent: totalSpent,
      remaining,
      percentage_used,
      category_breakdown: byCat,
    }

    const analyticsData: ExpenseAnalyticsType = {
      total_expenses: totalSpent,
      average_daily: trips.length > 0 ? totalSpent / trips.length : 0,
      highest_category: highestCategory,
      category_comparison: byCat,
    }

    return { budget: budgetData, analytics: analyticsData }
  }, [refreshKey, trips, totalBudget])

  const greet = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 18) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {greet()}, {user?.name?.split(' ')[0] || 'Traveler'}!
          </h1>
          <p className="text-muted-foreground">
            Here's your travel overview for today.
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => navigate('/trips/new')}>
            <PlusCircle className="mr-2 h-4 w-4" />
            New Trip
          </Button>
        </div>
      </div>

      <Card className="border-l-4 border-l-primary bg-card">
        <CardContent className="flex items-start gap-3 py-4">
          <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground">AI Travel Tip</p>
            {recsLoading ? (
              <p className="text-sm text-muted-foreground">Generating recommendations...</p>
            ) : recsError ? (
              <p className="text-sm text-muted-foreground">Unable to generate recommendations at the moment.</p>
            ) : !latestTrip ? (
              <p className="text-sm text-muted-foreground">Create a trip to receive personalized recommendations.</p>
            ) : recs.length > 0 ? (
              <p className="text-sm text-muted-foreground">{recs[0].description}</p>
            ) : (
              <p className="text-sm text-muted-foreground">Plan your next adventure! Check out the Hidden Gems page for off-the-beaten-path destinations.</p>
            )}
          </div>
          {latestTrip && (
            <Button variant="ghost" size="icon" className="shrink-0" onClick={() => fetchRecs(true)} disabled={recsLoading}>
              <RefreshCw className={`h-4 w-4 ${recsLoading ? 'animate-spin' : ''}`} />
            </Button>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-full bg-blue-500/15 p-3">
              <Plane className="h-5 w-5 text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Trips</p>
              <p className="text-2xl font-bold text-foreground">{trips.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-full bg-green-500/15 p-3">
              <TrendingUp className="h-5 w-5 text-green-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Expenses</p>
              <p className="text-2xl font-bold text-foreground">
                ${(budget?.total_spent ?? 0).toLocaleString()}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-full bg-yellow-500/15 p-3">
              <Wallet className="h-5 w-5 text-yellow-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Categories</p>
              <p className="text-2xl font-bold text-foreground">
                {Object.keys(budget?.category_breakdown || {}).length}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-full bg-purple-500/15 p-3">
              <Sparkles className="h-5 w-5 text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">AI Tips</p>
              <p className="text-2xl font-bold text-foreground">{recs.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <UpcomingTrips
          trips={trips}
          isLoading={isTripsLoading}
          onDelete={async (id) => {
            await tripsApi.deleteTrip(id)
            queryClient.invalidateQueries({ queryKey: ['upcoming-trips'] })
            queryClient.invalidateQueries({ queryKey: ['trips'] })
            const keys = [
              `travelplanner_carbon_${id}`,
              `travelplanner_itinerary_${id}`,
              `travelplanner_packing_items_${id}`,
              `travelplanner_packing_selections_${id}`,
              `travelplanner_expenses`,
            ]
            keys.forEach(k => localStorage.removeItem(k))
          }}
        />
        <BudgetOverview data={budget} isLoading={false} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ExpenseAnalytics data={analytics} isLoading={false} />
        <AIRecommendations
          recommendations={recs}
          isLoading={recsLoading}
          onRefresh={() => fetchRecs(true)}
          tripName={latestTrip?.destination}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card
          className="cursor-pointer border-dashed border-border transition-colors hover:bg-accent/50 hover:border-primary/50"
          onClick={() => navigate('/trips/new')}
        >
          <CardContent className="flex flex-col items-center gap-2 py-6 text-center">
            <PlusCircle className="h-8 w-8 text-primary" />
            <p className="font-medium text-foreground">New Trip</p>
            <p className="text-xs text-muted-foreground">Plan your next adventure</p>
          </CardContent>
        </Card>
        <Card
          className="cursor-pointer border-dashed border-border transition-colors hover:bg-accent/50 hover:border-primary/50"
          onClick={() => navigate('/trips')}
        >
          <CardContent className="flex flex-col items-center gap-2 py-6 text-center">
            <MapPin className="h-8 w-8 text-blue-400" />
            <p className="font-medium text-foreground">My Trips</p>
            <p className="text-xs text-muted-foreground">
              {trips.length} trip{trips.length !== 1 ? 's' : ''} planned
            </p>
          </CardContent>
        </Card>
        <Card
          className="cursor-pointer border-dashed border-border transition-colors hover:bg-accent/50 hover:border-primary/50"
          onClick={() => trips.length > 0 ? navigate(`/packing/${trips[0]?.id}`) : navigate('/trips')}
        >
          <CardContent className="flex flex-col items-center gap-2 py-6 text-center">
            <Luggage className="h-8 w-8 text-purple-400" />
            <p className="font-medium text-foreground">Packing List</p>
            <p className="text-xs text-muted-foreground">
              {trips.length > 0 ? `Check ${trips[0]?.destination} packing` : 'View your packing lists'}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
