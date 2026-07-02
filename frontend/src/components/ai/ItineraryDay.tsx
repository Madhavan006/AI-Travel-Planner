import { format, parseISO } from 'date-fns'
import { CloudSun, DollarSign } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import ActivityCard from './ActivityCard'
import type { DayPlan } from '@/types'

interface ItineraryDayProps {
  day: DayPlan
  weatherNote?: string
  transportSuggestion?: string
  onReorder?: (dayNumber: number, fromIndex: number, toIndex: number) => void
}

export function ItineraryDay({ day, weatherNote, transportSuggestion, onReorder }: ItineraryDayProps) {
  const totalCost = day.activities.reduce((sum, a) => sum + (a.cost || 0), 0)
  const dateStr = day.date ? format(parseISO(day.date), 'EEEE, MMM d, yyyy') : ''

  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('text/plain', String(index))
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent, toIndex: number) => {
    e.preventDefault()
    const fromIndex = Number(e.dataTransfer.getData('text/plain'))
    if (fromIndex !== toIndex && onReorder) {
      onReorder(day.dayNumber, fromIndex, toIndex)
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">Day {day.dayNumber}</CardTitle>
            {dateStr && <p className="text-sm text-muted-foreground">{dateStr}</p>}
          </div>
          <div className="flex items-center gap-3 text-sm">
            {totalCost > 0 && (
              <span className="flex items-center gap-1 text-muted-foreground">
                <DollarSign className="h-4 w-4" />
                ${totalCost.toFixed(2)}
              </span>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {day.notes && (
          <p className="rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
            {day.notes}
          </p>
        )}

        {day.activities.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No activities planned for today. Generate an itinerary or add activities manually.
          </p>
        ) : (
          <div className="space-y-2">
            {day.activities.map((activity, index) => (
              <ActivityCard
                key={activity.id || index}
                activity={activity}
                isDraggable={!!onReorder}
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, index)}
              />
            ))}
          </div>
        )}

        {(weatherNote || transportSuggestion) && (
          <>
            <Separator />
            <div className="flex flex-wrap gap-3 pt-1">
              {weatherNote && (
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <CloudSun className="h-3.5 w-3.5" />
                  {weatherNote}
                </div>
              )}
              {transportSuggestion && (
                <span className="text-xs text-muted-foreground">
                  Transport: {transportSuggestion}
                </span>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
