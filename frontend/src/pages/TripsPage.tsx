import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { tripsApi } from '@/services/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import TripCard from '@/components/trip/TripCard'
import { PlusCircle, Search, ArrowUpDown, MapPin, Frown } from 'lucide-react'
import type { Trip } from '@/types'

const statusOptions = [
  { value: 'all', label: 'All Status' },
  { value: 'planning', label: 'Planning' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

const sortOptions = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'budget-high', label: 'Budget: High to Low' },
  { value: 'budget-low', label: 'Budget: Low to High' },
  { value: 'start-date', label: 'Start Date' },
]

export default function TripsPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortBy, setSortBy] = useState('newest')

  const { data: trips, isLoading, error } = useQuery<Trip[]>({
    queryKey: ['trips'],
    queryFn: async () => {
      const res = await tripsApi.getTrips()
      return res.trips || res.data?.trips || res
    },
  })

  const filteredTrips = useMemo(() => {
    if (!trips) return []
    let list = [...trips]
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter((t) => t.destination.toLowerCase().includes(q))
    }
    if (statusFilter !== 'all') {
      list = list.filter((t) => t.status === statusFilter)
    }
    list.sort((a, b) => {
      switch (sortBy) {
        case 'oldest': return new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        case 'budget-high': return b.budget - a.budget
        case 'budget-low': return a.budget - b.budget
        case 'start-date': return new Date(a.start_date).getTime() - new Date(b.start_date).getTime()
        default: return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      }
    })
    return list
  }, [trips, search, statusFilter, sortBy])

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">My Trips</h1>
          <p className="text-muted-foreground">
            {filteredTrips.length} trip{filteredTrips.length !== 1 ? 's' : ''}
            {trips && trips.length !== filteredTrips.length ? ` (filtered from ${trips.length})` : ''}
          </p>
        </div>
        <Button onClick={() => navigate('/trips/new')}>
          <PlusCircle className="mr-2 h-4 w-4" /> New Trip
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search by destination..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[160px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {statusOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <ArrowUpDown className="mr-2 h-4 w-4" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {sortOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="h-40 w-full rounded-lg" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-2 w-full" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center gap-3 py-20 text-center">
          <Frown className="h-12 w-12 text-muted-foreground" />
          <h3 className="text-lg font-semibold text-foreground">Failed to load trips</h3>
          <p className="text-sm text-muted-foreground">Something went wrong. Please try again.</p>
          <Button variant="outline" onClick={() => window.location.reload()}>Retry</Button>
        </div>
      ) : filteredTrips.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-20 text-center">
          <div className="rounded-full bg-muted p-6">
            <MapPin className="h-12 w-12 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-semibold text-foreground">No trips yet!</h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            {search || statusFilter !== 'all'
              ? 'Try changing your search or filter criteria.'
              : 'Create a new trip and start exploring the world with AI-powered planning.'}
          </p>
          {!search && statusFilter === 'all' && (
            <Button onClick={() => navigate('/trips/new')}>
              <PlusCircle className="mr-2 h-4 w-4" /> Create Your First Trip
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTrips.map((trip) => (
            <TripCard key={trip.id} trip={trip} />
          ))}
        </div>
      )}
    </div>
  )
}
