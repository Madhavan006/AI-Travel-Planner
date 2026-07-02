import { Link } from 'react-router-dom'
import { format, differenceInDays } from 'date-fns'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Calendar, MapPin, Eye, Edit, Trash2, Clock } from 'lucide-react'
import type { Trip } from '@/types'

interface UpcomingTripsProps {
  trips: Trip[]
  isLoading: boolean
  onDelete?: (id: string) => void
}

export default function UpcomingTrips({ trips, isLoading, onDelete }: UpcomingTripsProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-40" />
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </CardContent>
      </Card>
    )
  }

  if (!trips.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg text-foreground">
            <Calendar className="h-5 w-5 text-primary" />
            Upcoming Trips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center gap-2 py-8 text-center">
            <MapPin className="h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No upcoming trips</p>
            <Button asChild variant="outline" size="sm">
              <Link to="/trips/new">Plan a Trip</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-lg text-foreground">
          <Calendar className="h-5 w-5 text-primary" />
          Upcoming Trips
        </CardTitle>
        <Button asChild variant="ghost" size="sm">
          <Link to="/trips">View All</Link>
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {trips.slice(0, 4).map((trip) => {
          const daysUntil = differenceInDays(new Date(trip.start_date), new Date())
          return (
            <div
              key={trip.id}
              className="group relative overflow-hidden rounded-lg border border-border bg-card p-4 transition-colors hover:bg-accent/50"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="truncate font-medium text-foreground">{trip.destination}</h4>
                    <Badge variant={daysUntil <= 3 ? 'destructive' : 'secondary'}>
                      {daysUntil <= 0 ? 'Ongoing' : `${daysUntil}d left`}
                    </Badge>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{trip.destination}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {format(new Date(trip.start_date), 'MMM d')} -{' '}
                      {format(new Date(trip.end_date), 'MMM d, yyyy')}
                    </span>
                  </div>
                  {trip.budget > 0 && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      Budget: ${trip.budget.toLocaleString()}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 gap-1">
                  <Button asChild variant="ghost" size="icon" className="h-8 w-8 text-blue-400 hover:text-blue-300">
                    <Link to={`/trips/${trip.id}`}>
                      <Eye className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="ghost" size="icon" className="h-8 w-8 text-blue-400 hover:text-blue-300">
                    <Link to={`/trips/${trip.id}?edit=true`}>
                      <Edit className="h-4 w-4" />
                    </Link>
                  </Button>
                  {onDelete && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-red-400 hover:text-red-300"
                      onClick={() => onDelete(trip.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
