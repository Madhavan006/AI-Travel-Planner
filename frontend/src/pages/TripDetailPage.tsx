import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { format, parseISO } from 'date-fns'
import {
  MapPin, CalendarDays, Wallet, ArrowLeft, Sparkles, Package,
  ScrollText, Plus, Leaf,
} from 'lucide-react'
import { tripsApi } from '@/services/api'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  getItinerary, getExpenses, getPackingItems, getPackingSelections,
} from '@/utils/dataStore'
import RecommendationCard from '@/components/ai/RecommendationCard'

const statusColors: Record<string, string> = {
  planning: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  ongoing: 'bg-green-500/20 text-green-300 border-green-500/30',
  completed: 'bg-gray-500/20 text-gray-300 border-gray-500/30',
  cancelled: 'bg-red-500/20 text-red-300 border-red-500/30',
}

export default function TripDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')
  const [refreshKey, setRefreshKey] = useState(0)

  // Listen for data changes
  useEffect(() => {
    const handler = () => setRefreshKey(k => k + 1)
    window.addEventListener('travelplanner:data-changed', handler)
    return () => window.removeEventListener('travelplanner:data-changed', handler)
  }, [])

  const { data: trip, isLoading, error } = useQuery({
    queryKey: ['trip', id],
    queryFn: () => tripsApi.getTrip(id!),
    enabled: !!id,
  })

  const [carbonData, setCarbonData] = useState<any>(null)
  useEffect(() => {
    if (!id) return
    try {
      const raw = localStorage.getItem('travelplanner_carbon_' + id)
      if (raw) setCarbonData(JSON.parse(raw))
    } catch {}
  }, [id, refreshKey])

  useEffect(() => {
    if (error && id) {
      const keys = [
        `travelplanner_carbon_${id}`,
        `travelplanner_itinerary_${id}`,
        `travelplanner_packing_items_${id}`,
        `travelplanner_packing_selections_${id}`,
      ]
      keys.forEach(k => localStorage.removeItem(k))
      const timer = setTimeout(() => navigate('/trips'), 3000)
      return () => clearTimeout(timer)
    }
  }, [error, id, navigate])

  const goBack = () => {
    if (window.history.length > 1) navigate(-1)
    else navigate('/trips')
  }

  // Read from shared data store
  const itineraryDays = id ? getItinerary(id) : []
  const expList = id ? getExpenses(id) : []
  const packingItems = id ? getPackingItems(id) : []
  const packingSelected = id ? getPackingSelections(id) : []

  const totalSpent = expList.reduce((s: number, e: any) => s + (e.amount || 0), 0)

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-6">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-48 w-full rounded-xl" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  if (error || !trip) {
    return (
      <div className="flex flex-col items-center gap-4 py-20 text-center">
        <MapPin className="h-12 w-12 text-muted-foreground" />
        <h2 className="text-xl font-semibold text-foreground">Trip not found</h2>
        <p className="text-sm text-muted-foreground">This trip doesn't exist or has been removed.</p>
        <p className="text-xs text-muted-foreground">Redirecting to trips list...</p>
        <Button variant="outline" onClick={() => navigate('/trips')}>Back to Trips</Button>
      </div>
    )
  }

  const start = parseISO(trip.start_date)
  const end = parseISO(trip.end_date)
  const totalDays = Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1)
  const statusClass = statusColors[trip.status] || statusColors.planning

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={goBack} className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-5 w-5" />
        </Button>
      </div>

      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary/20 via-primary/5 to-background p-6 sm:p-8">
        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold text-foreground sm:text-3xl">{trip.destination}</h1>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <CalendarDays className="h-4 w-4" />
                {format(start, 'MMM d')} — {format(end, 'MMM d, yyyy')}
              </span>
              <span className="flex items-center gap-1">
                <Wallet className="h-4 w-4" />
                ${trip.budget?.toLocaleString() || '0'}
              </span>
              <Badge className={statusClass}>{trip.status}</Badge>
            </div>
            {trip.interests && trip.interests.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {trip.interests.map((i: string) => (
                  <Badge key={i} variant="secondary" className="text-xs">{i}</Badge>
                ))}
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => navigate(`/itinerary/${trip.id}`)}>
              <ScrollText className="mr-1.5 h-4 w-4" /> Itinerary ({itineraryDays.length})
            </Button>
            <Button size="sm" variant="outline" onClick={() => navigate(`/packing/${trip.id}`)}>
              <Package className="mr-1.5 h-4 w-4" /> Packing ({packingItems.length})
            </Button>
          </div>
        </div>
        <div className="relative z-10 mt-4">
          <div className="flex justify-between text-sm text-muted-foreground mb-1">
            <span>Progress</span>
            <span>{totalDays} days</span>
          </div>
          <Progress value={100} className="h-2" />
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full flex-wrap h-auto">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="itinerary">Itinerary {itineraryDays.length > 0 && `(${itineraryDays.length})`}</TabsTrigger>
          <TabsTrigger value="expenses">Expenses {expList.length > 0 && `(${expList.length})`}</TabsTrigger>
          <TabsTrigger value="packing">Packing {packingItems.length > 0 && `(${packingItems.length})`}</TabsTrigger>
          <TabsTrigger value="carbon">Carbon</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-3">Trip Summary</h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Duration</p>
                  <p className="font-medium text-foreground">{totalDays} days</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Budget</p>
                  <p className="font-medium text-foreground">${trip.budget?.toLocaleString() || '0'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Travel Style</p>
                  <p className="font-medium text-foreground capitalize">{trip.travel_style || 'Not set'}</p>
                </div>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-3 text-sm">
                <div className="rounded-lg bg-muted/50 p-3 text-center">
                  <p className="text-muted-foreground">Itinerary Days</p>
                  <p className="text-xl font-bold text-foreground">{itineraryDays.length}</p>
                </div>
                <div className="rounded-lg bg-muted/50 p-3 text-center">
                  <p className="text-muted-foreground">Expenses</p>
                  <p className="text-xl font-bold text-foreground">${totalSpent.toFixed(0)}</p>
                </div>
                <div className="rounded-lg bg-muted/50 p-3 text-center">
                  <p className="text-muted-foreground">Packing Items</p>
                  <p className="text-xl font-bold text-foreground">{packingSelected.length}/{packingItems.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <RecommendationCard
            destination={trip.destination}
            budget={trip.budget || 0}
            duration={totalDays}
            travelStyle={trip.travel_style}
          />
        </TabsContent>

        <TabsContent value="itinerary" className="space-y-4">
          {!itineraryDays.length ? (
            <Card>
              <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
                <ScrollText className="h-12 w-12 text-muted-foreground" />
                <div>
                  <h3 className="font-semibold text-foreground">No itinerary yet</h3>
                  <p className="text-sm text-muted-foreground">Create a day-by-day itinerary to get started.</p>
                </div>
                <Button onClick={() => navigate(`/itinerary/${trip.id}`)}>
                  <ScrollText className="mr-2 h-4 w-4" /> Create Itinerary
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {(Array.isArray(itineraryDays) ? itineraryDays : []).map((day: any, di: number) => (
                <Card key={day.day_number || di}>
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-foreground mb-2">
                      Day {day.day_number || di + 1} — {day.date ? format(parseISO(day.date), 'MMM d, yyyy') : ''}
                    </h4>
                    <div className="space-y-2">
                      {(day.activities || []).map((a: any, i: number) => (
                        <div key={a.id || i} className="flex gap-3 rounded-lg bg-muted/50 p-3">
                          <span className="text-sm font-medium text-muted-foreground w-12 shrink-0">{a.time}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground">{a.title}</p>
                            {a.description && <p className="text-xs text-muted-foreground">{a.description}</p>}
                          </div>
                          {a.cost != null && a.cost > 0 && (
                            <span className="text-sm text-muted-foreground shrink-0">${a.cost}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="expenses" className="space-y-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-foreground">Expenses ({expList.length})</h3>
                <Button size="sm" onClick={() => navigate(`/expenses/${trip.id}`)}>
                  <Plus className="mr-1.5 h-4 w-4" /> Manage
                </Button>
              </div>
              {!expList.length ? (
                <p className="py-8 text-center text-sm text-muted-foreground">No expenses recorded yet.</p>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted">
                    <span className="text-sm font-medium text-foreground">Total</span>
                    <span className="text-lg font-bold text-foreground">${totalSpent.toLocaleString()}</span>
                  </div>
                  <Separator />
                  {expList.map((e: any) => (
                    <div key={e.id} className="flex items-center justify-between rounded-lg p-2.5 hover:bg-muted/50 transition-colors">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-foreground truncate">{e.description || e.category}</p>
                        <p className="text-xs text-muted-foreground">{e.category} · {e.date?.split('T')[0]}</p>
                      </div>
                      <span className="text-sm font-medium text-foreground ml-2">${(e.amount || 0).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="packing" className="space-y-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-foreground">Packing List ({packingSelected.length}/{packingItems.length})</h3>
                <Button size="sm" variant="outline" onClick={() => navigate(`/packing/${trip.id}`)}>
                  <Package className="mr-1.5 h-4 w-4" /> Manage
                </Button>
              </div>
              {!packingItems.length ? (
                <div className="flex flex-col items-center gap-4 py-8 text-center">
                  <Package className="h-10 w-10 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">No packing list generated yet.</p>
                  <Button size="sm" onClick={() => navigate(`/packing/${trip.id}`)}>
                    <Sparkles className="mr-1.5 h-4 w-4" /> Generate Packing List
                  </Button>
                </div>
              ) : (
                <div className="space-y-1">
                  {packingItems.map((item: any, i: number) => {
                    const isChecked = packingSelected.includes(item.name)
                    return (
                      <div key={item.name || i} className={`flex items-center gap-2 rounded-lg p-2 text-sm ${isChecked ? 'bg-primary/5 ring-1 ring-primary/20' : ''}`}>
                        <div className={`w-4 h-4 rounded border-2 shrink-0 flex items-center justify-center ${isChecked ? 'bg-primary border-primary' : 'border-muted-foreground/40'}`}>
                          {isChecked && <span className="text-primary-foreground text-[10px]">✓</span>}
                        </div>
                        <span className={`flex-1 ${isChecked ? 'text-foreground font-medium' : 'text-foreground'}`}>{item.name}</span>
                        {item.essential && <Badge variant="outline" className="text-[10px]">Essential</Badge>}
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="carbon" className="space-y-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Leaf className="h-5 w-5 text-green-400" />
                <h3 className="text-lg font-semibold text-foreground">Carbon Footprint</h3>
              </div>
              {carbonData ? (
                <div className="space-y-4">
                  <div className="rounded-lg bg-muted p-4 text-center">
                    <p className="text-3xl font-bold text-green-400">{carbonData.emissions.toFixed(1)}</p>
                    <p className="text-sm text-muted-foreground">kg CO₂</p>
                    <p className="text-xs text-muted-foreground mt-1">{carbonData.transport} · {carbonData.distance} km</p>
                  </div>
                  <Button size="sm" className="w-full" onClick={() => navigate(`/carbon/${id}`)}>
                    <Leaf className="mr-1.5 h-4 w-4" /> View Full Calculator
                  </Button>
                </div>
              ) : (
                <>
                  <p className="text-sm text-muted-foreground mb-4">Calculate the environmental impact of this trip.</p>
                  <Button size="sm" onClick={() => navigate(`/carbon/${id}`)}>
                    <Leaf className="mr-1.5 h-4 w-4" /> Calculate
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
