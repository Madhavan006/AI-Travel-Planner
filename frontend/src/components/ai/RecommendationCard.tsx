import { useState } from 'react'
import { Sparkles, Loader2, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { aiApi } from '@/services/api'

interface RecommendationCardProps {
  destination: string
  budget: number
  duration: number
  travelStyle?: string
}

export default function RecommendationCard({
  destination,
  budget,
  duration,
  travelStyle,
}: RecommendationCardProps) {
  const [recommendation, setRecommendation] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchRecommendation = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await aiApi.getAiRecommendation({
        destination,
        budget,
        duration,
        travel_style: travelStyle,
      })
      setRecommendation(response.recommendation)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to get recommendation. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="w-full border-primary/20 bg-card">
      <CardContent className="p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary shrink-0" />
          <h3 className="text-lg font-semibold text-foreground">AI Travel Recommendation</h3>
        </div>

        {/* Initial state */}
        {!recommendation && !isLoading && !error && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Get a student-friendly travel tip and must-visit attraction for your trip.
            </p>
            <Button onClick={fetchRecommendation} className="w-full sm:w-auto">
              Get AI Recommendation
            </Button>
          </div>
        )}

        {/* Loading state */}
        {isLoading && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground py-2">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            <span>Generating recommendation...</span>
          </div>
        )}

        {/* Error state */}
        {error && !isLoading && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-3 rounded-lg">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
            <Button onClick={fetchRecommendation} variant="outline" className="w-full sm:w-auto">
              Try Again
            </Button>
          </div>
        )}

        {/* Success state */}
        {recommendation && !isLoading && !error && (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-muted/50 border border-muted text-sm text-foreground leading-relaxed">
              {recommendation}
            </div>
            <Button onClick={fetchRecommendation} variant="outline" className="w-full sm:w-auto">
              Generate Again
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
