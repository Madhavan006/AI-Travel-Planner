import { useNavigate } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { MapPin, CalendarDays, Wallet } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import type { Trip } from '@/types'

interface TripCardProps {
  trip: Trip
}

const statusConfig: Record<string, { label: string; className: string }> = {
  planning: { label: 'Planning', className: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
  ongoing: { label: 'Ongoing', className: 'bg-green-500/20 text-green-300 border-green-500/30' },
  completed: { label: 'Completed', className: 'bg-gray-500/20 text-gray-300 border-gray-500/30' },
  cancelled: { label: 'Cancelled', className: 'bg-red-500/20 text-red-300 border-red-500/30' },
}

const gradients = [
  'from-blue-600 to-cyan-500',
  'from-purple-600 to-pink-500',
  'from-emerald-600 to-teal-500',
  'from-orange-600 to-rose-500',
  'from-indigo-600 to-violet-500',
  'from-amber-600 to-yellow-500',
]

export default function TripCard({ trip }: TripCardProps) {
  const navigate = useNavigate()
  const status = statusConfig[trip.status] || statusConfig.planning
  const gradientIndex = trip.id.charCodeAt(0) % gradients.length
  const start = parseISO(trip.start_date)
  const end = parseISO(trip.end_date)
  const totalDays = Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1)
  const elapsedDays = trip.status === 'ongoing'
    ? Math.min(totalDays, Math.max(0, Math.round((Date.now() - start.getTime()) / (1000 * 60 * 60 * 24))))
    : trip.status === 'completed' ? totalDays : 0
  const progress = (elapsedDays / totalDays) * 100

  return (
    <Card
      className="group cursor-pointer overflow-hidden border-border bg-card transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-primary/30"
      onClick={() => navigate(`/trips/${trip.id}`)}
    >
      <div className={cn('relative h-40 bg-gradient-to-br', gradients[gradientIndex])}>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-3 left-4 right-4">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-4 w-4 shrink-0 text-white" />
            <h3 className="font-semibold truncate text-white">{trip.destination}</h3>
          </div>
        </div>
        <Badge className={cn('absolute right-3 top-3 border', status.className)}>
          {status.label}
        </Badge>
      </div>
      <CardContent className="space-y-3 p-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarDays className="h-4 w-4 shrink-0" />
          <span>
            {format(start, 'MMM d')} - {format(end, 'MMM d, yyyy')}
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Wallet className="h-4 w-4 shrink-0" />
          <span>${trip.budget.toLocaleString()}</span>
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-1.5" />
        </div>
      </CardContent>
    </Card>
  )
}
