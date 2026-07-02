import { useState } from 'react'
import { Sparkles, Loader2, Check, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { ItineraryDay } from './ItineraryDay'
import type { DayPlan } from '@/types'

interface ItineraryGeneratorProps {
  tripId: string
  onGenerate: (tripId: string) => Promise<DayPlan[]>
  onAccept: (days: DayPlan[]) => void
  onRegenerateDay?: (tripId: string, dayNumber: number) => Promise<DayPlan>
}

export function ItineraryGenerator({ tripId, onGenerate, onAccept, onRegenerateDay }: ItineraryGeneratorProps) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedDays, setGeneratedDays] = useState<DayPlan[] | null>(null)
  const [regeneratingDay, setRegeneratingDay] = useState<number | null>(null)

  const handleGenerate = async () => {
    setIsGenerating(true)
    try {
      const days = await onGenerate(tripId)
      setGeneratedDays(days)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleRegenerateDay = async (dayNumber: number) => {
    if (!onRegenerateDay || !generatedDays) return
    setRegeneratingDay(dayNumber)
    try {
      const newDay = await onRegenerateDay(tripId, dayNumber)
      setGeneratedDays((prev) =>
        prev!.map((d) => (d.dayNumber === dayNumber ? newDay : d))
      )
    } finally {
      setRegeneratingDay(null)
    }
  }

  if (isGenerating) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16">
          <div className="relative mb-6">
            <div className="h-16 w-16 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <Sparkles className="absolute inset-0 m-auto h-6 w-6 text-primary" />
          </div>
          <h3 className="text-lg font-semibold">AI is planning your trip</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Analyzing your destination, interests, and preferences...
          </p>
          <div className="mt-6 flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-2 w-2 animate-bounce rounded-full bg-primary"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
          <div className="mt-8 w-full max-w-xs space-y-2">
            <div className="h-3 animate-pulse rounded bg-muted" />
            <div className="h-3 w-3/4 animate-pulse rounded bg-muted" style={{ animationDelay: '0.1s' }} />
            <div className="h-3 w-1/2 animate-pulse rounded bg-muted" style={{ animationDelay: '0.2s' }} />
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!generatedDays) {
    return (
      <Card
        className="cursor-pointer border-dashed transition-colors hover:bg-accent/50"
        onClick={handleGenerate}
      >
        <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
          <div className="rounded-full bg-primary/10 p-4">
            <Sparkles className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Generate Full Itinerary</h3>
            <p className="mt-1 text-sm text-muted-foreground max-w-sm">
              Let AI create a personalized day-by-day itinerary based on your destination, interests, and budget.
            </p>
          </div>
          <Button>
            <Sparkles className="mr-2 h-4 w-4" /> Generate with AI
          </Button>
        </CardContent>
      </Card>
    )
  }

  const totalCost = generatedDays.reduce((sum, d) =>
    sum + d.activities.reduce((s, a) => s + (a.cost || 0), 0), 0
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">Generated Itinerary</h3>
          <p className="text-sm text-muted-foreground">
            {generatedDays.length} days · ${totalCost.toFixed(2)} total estimated cost
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleGenerate}>
            <RotateCcw className="mr-2 h-4 w-4" /> Regenerate All
          </Button>
          <Button onClick={() => onAccept(generatedDays)}>
            <Check className="mr-2 h-4 w-4" /> Accept Itinerary
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {generatedDays.map((day) => (
          <div key={day.dayNumber} className="relative">
            {onRegenerateDay && (
              <Button
                variant="ghost"
                size="sm"
                className="absolute top-2 right-2 z-10"
                onClick={() => handleRegenerateDay(day.dayNumber)}
                disabled={regeneratingDay === day.dayNumber}
              >
                {regeneratingDay === day.dayNumber ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <RotateCcw className="h-3 w-3" />
                )}
                <span className="ml-1 text-xs">Regenerate</span>
              </Button>
            )}
            <ItineraryDay day={day} />
          </div>
        ))}
      </div>

      {/* Cost Breakdown */}
      <Card>
        <CardContent className="p-4">
          <h4 className="mb-3 text-sm font-medium">Cost Breakdown</h4>
          <div className="space-y-1.5">
            {generatedDays.map((day) => {
              const dayCost = day.activities.reduce((s, a) => s + (a.cost || 0), 0)
              return (
                <div key={day.dayNumber} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Day {day.dayNumber}</span>
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-24 overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${totalCost > 0 ? (dayCost / totalCost) * 100 : 0}%` }}
                      />
                    </div>
                    <span className="w-16 text-right font-medium">${dayCost.toFixed(0)}</span>
                  </div>
                </div>
              )
            })}
          </div>
          <Separator className="my-2" />
          <div className="flex items-center justify-between text-sm font-semibold">
            <span>Total</span>
            <span>${totalCost.toFixed(2)}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

