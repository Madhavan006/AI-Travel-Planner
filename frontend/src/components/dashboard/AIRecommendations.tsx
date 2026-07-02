import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Lightbulb, Sparkles, X, MapPin, Bus, Utensils, Shield, RefreshCw,
} from 'lucide-react'
import type { AIRecommendation } from '@/types'

interface AIRecommendationsProps {
  recommendations: AIRecommendation[]
  isLoading: boolean
  onRefresh?: () => void
  tripName?: string
}

const TYPE_ICONS: Record<string, React.ReactNode> = {
  attraction: <MapPin className="h-4 w-4" />,
  budget: <Lightbulb className="h-4 w-4" />,
  transport: <Bus className="h-4 w-4" />,
  food: <Utensils className="h-4 w-4" />,
  safety: <Shield className="h-4 w-4" />,
}

const TYPE_COLORS: Record<string, string> = {
  attraction: 'border-l-blue-500',
  budget: 'border-l-red-500',
  transport: 'border-l-purple-500',
  food: 'border-l-amber-500',
  safety: 'border-l-green-500',
}

export default function AIRecommendations({
  recommendations,
  isLoading,
  onRefresh,
  tripName,
}: AIRecommendationsProps) {
  const [dismissed, setDismissed] = useState<Set<string>>(new Set())

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </CardContent>
      </Card>
    )
  }

  const visible = recommendations.filter((r) => !dismissed.has(r.title))

  if (!visible.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg text-foreground">
            <Sparkles className="h-5 w-5 text-primary" />
            AI Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center gap-2 py-8 text-center">
            <Lightbulb className="h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              {isLoading ? 'Generating recommendations...' : recommendations.length === 0
                ? tripName ? `No recommendations available for ${tripName}.` : 'Create a trip to receive personalized recommendations.'
                : 'All recommendations dismissed'}
            </p>
            {onRefresh && tripName && !isLoading && (
              <Button variant="outline" size="sm" className="mt-2" onClick={onRefresh}>
                <RefreshCw className="mr-1.5 h-4 w-4" /> Refresh Recommendations
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg text-foreground">
          <Sparkles className="h-5 w-5 text-primary" />
          AI Recommendations
        </CardTitle>
        <div className="flex items-center gap-2">
          {tripName && <span className="text-xs text-muted-foreground">for {tripName}</span>}
          {onRefresh && (
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onRefresh} disabled={isLoading}>
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[320px] px-6 pb-6">
          <div className="space-y-3">
            {visible.map((rec) => (
              <div
                key={rec.title}
                className={`rounded-lg border-l-4 bg-card p-4 shadow-sm transition-all hover:shadow-md ${
                  TYPE_COLORS[rec.type] || 'border-l-primary'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 rounded-full bg-primary/10 p-1.5">
                      {TYPE_ICONS[rec.type] || <Lightbulb className="h-4 w-4 text-primary" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-foreground">{rec.title}</p>
                        <Badge
                          variant={rec.priority === 'high' ? 'destructive' : rec.priority === 'medium' ? 'default' : 'secondary'}
                          className="text-[10px]"
                        >
                          {rec.priority}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {rec.description}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 shrink-0 text-muted-foreground hover:text-foreground"
                    onClick={() => setDismissed((prev) => new Set(prev).add(rec.title))}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
