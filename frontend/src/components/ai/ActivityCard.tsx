import { MapPin, DollarSign, Timer } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { Activity } from '@/types'

const categoryConfig: Record<string, { label: string; className: string }> = {
  attraction: { label: 'Attraction', className: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400' },
  food: { label: 'Food', className: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400' },
  transport: { label: 'Transport', className: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' },
  accommodation: { label: 'Accommodation', className: 'bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400' },
  shopping: { label: 'Shopping', className: 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-400' },
  entertainment: { label: 'Entertainment', className: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' },
  nature: { label: 'Nature', className: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' },
  culture: { label: 'Culture', className: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400' },
  sports: { label: 'Sports', className: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' },
  other: { label: 'Other', className: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400' },
}

interface ActivityCardProps {
  activity: Activity
  isDraggable?: boolean
  onDragStart?: (e: React.DragEvent) => void
  onDragOver?: (e: React.DragEvent) => void
  onDrop?: (e: React.DragEvent) => void
}

export default function ActivityCard({ activity, isDraggable, onDragStart, onDragOver, onDrop }: ActivityCardProps) {
  const category = categoryConfig[activity.category] || categoryConfig.other
  const hasLocation = activity.location?.lat && activity.location?.lng

  return (
    <div
      draggable={isDraggable}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      className={cn(
        'group relative flex gap-4 rounded-lg border bg-card p-4 transition-all duration-200',
        isDraggable && 'cursor-grab active:cursor-grabbing hover:shadow-md hover:border-primary/30'
      )}
    >
      {/* Time Column */}
      <div className="flex w-16 shrink-0 flex-col items-center">
        <span className="text-sm font-medium text-foreground">{activity.time}</span>
        {activity.duration && (
          <span className="mt-1 flex items-center gap-0.5 text-xs text-muted-foreground">
            <Timer className="h-3 w-3" />
            {activity.duration}m
          </span>
        )}
      </div>

      {/* Timeline Dot */}
      <div className="relative flex flex-col items-center">
        <div className={cn(
          'mt-1.5 h-3 w-3 rounded-full ring-2 ring-background',
          categoryConfig[activity.category]?.className?.split(' ')[0] === 'bg-purple-100'
            ? 'bg-purple-500'
            : categoryConfig[activity.category]?.className?.split(' ')[0] === 'bg-orange-100'
              ? 'bg-orange-500'
              : categoryConfig[activity.category]?.className?.split(' ')[0] === 'bg-blue-100'
                ? 'bg-blue-500'
                : 'bg-gray-400'
        )} />
        <div className="mt-1 w-0.5 flex-1 bg-border" />
      </div>

      {/* Content */}
      <div className="flex-1 space-y-1.5 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-medium truncate">{activity.title}</p>
            {activity.description && (
              <p className="text-sm text-muted-foreground line-clamp-2">{activity.description}</p>
            )}
          </div>
          <Badge variant="outline" className={cn('shrink-0 border-0 text-xs', category.className)}>
            {category.label}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          {hasLocation && (
            <a
              href={`https://www.google.com/maps?q=${activity.location!.lat},${activity.location!.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-primary transition-colors"
            >
              <MapPin className="h-3 w-3" />
              {activity.location?.address || 'View on map'}
            </a>
          )}
          {activity.cost !== undefined && activity.cost > 0 && (
            <span className="flex items-center gap-1">
              <DollarSign className="h-3 w-3" />
              {activity.cost.toFixed(2)}
            </span>
          )}
          {activity.bookingRequired && (
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">Booking Required</Badge>
          )}
        </div>

        {activity.tags && activity.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {activity.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Drag Handle */}
      {isDraggable && (
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <svg className="h-4 w-4 text-muted-foreground" viewBox="0 0 16 16" fill="currentColor">
            <circle cx="5" cy="4" r="1.5" /><circle cx="11" cy="4" r="1.5" />
            <circle cx="5" cy="8" r="1.5" /><circle cx="11" cy="8" r="1.5" />
            <circle cx="5" cy="12" r="1.5" /><circle cx="11" cy="12" r="1.5" />
          </svg>
        </div>
      )}
    </div>
  )
}
