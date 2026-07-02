import { useState, useEffect, useMemo } from "react"
import { useParams } from "react-router-dom"
import { Leaf, Plane, Car, Bus, Train, AlertCircle, BarChart3, ArrowRight } from "lucide-react"
import { Button } from "../components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card"
import { Badge } from "../components/ui/badge"
import { Input } from "../components/ui/input"
import { Skeleton } from "../components/ui/skeleton"
import { tripsApi } from "../services/api"
import { useToast } from "../components/ui/use-toast"
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts"
import {
  calculateEmissions, getAllModeEmissions, getSustainabilityRating, getAlternatives, TRANSPORT_TYPES,
} from "../utils/carbonCalculator"

const TRANSPORT_ICONS: Record<string, React.ElementType> = {
  Flight: Plane,
  Car,
  Bus,
  Train,
}

const BAR_COLORS = ["#EF4444", "#3B82F6", "#F59E0B", "#10B981"]

interface CarbonResult {
  transport: string
  distance: number
  emissions: number
  rating: string
  alternatives: { mode: string; emissions: number; savings: number; savingsPercent: number }[]
  allModes: { mode: string; emissions: number; factor: number }[]
}

export default function CarbonPage() {
  const { tripId } = useParams()
  const { toast } = useToast()
  const [trip, setTrip] = useState<any>(null)
  const [tripLoading, setTripLoading] = useState(true)
  const [transport, setTransport] = useState("Flight")
  const [distance, setDistance] = useState("")
  const [error, setError] = useState("")
  const [result, setResult] = useState<CarbonResult | null>(null)
  const [showChart, setShowChart] = useState(false)

  useEffect(() => {
    if (!tripId) return
    setTripLoading(true)
    tripsApi.getTrip(tripId)
      .then(t => {
        setTrip(t)
        if (t.start_date && t.end_date) {
          const start = new Date(t.start_date)
          const end = new Date(t.end_date)
          const days = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000))
          const estimatedDistance = days * 200
          setDistance(String(estimatedDistance))
        }
      })
      .catch(() => {})
      .finally(() => setTripLoading(false))
  }, [tripId])

  const handleCalculate = () => {
    const dist = parseFloat(distance)
    if (!distance.trim() || isNaN(dist) || dist <= 0) {
      setError("Please enter a valid distance.")
      return
    }
    setError("")
    const emissions = calculateEmissions(dist, transport)
    const rating = getSustainabilityRating(emissions).label
    const alternatives = getAlternatives(transport, dist, emissions)
    const allModes = getAllModeEmissions(dist)
    const res = { transport, distance: dist, emissions, rating, alternatives, allModes }
    setResult(res)
    setShowChart(true)
    if (tripId) {
      localStorage.setItem('travelplanner_carbon_' + tripId, JSON.stringify(res))
    }
    toast({ title: "Carbon footprint calculated!" })
  }

  const ratingInfo = useMemo(() => {
    if (!result) return null
    return getSustainabilityRating(result.emissions)
  }, [result])

  if (tripLoading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-48" />
        <Skeleton className="h-32" />
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Carbon Footprint</h1>
        <p className="text-muted-foreground mt-1">
          {trip ? `Calculate emissions for ${trip.destination}` : "Calculate your trip's environmental impact"}
        </p>
      </div>

      {/* Input Section */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div>
            <label className="text-sm font-medium mb-1.5 block">Transport Mode</label>
            <div className="flex gap-2 flex-wrap">
              {TRANSPORT_TYPES.map(mode => {
                const Icon = TRANSPORT_ICONS[mode]
                return (
                  <Button
                    key={mode}
                    type="button"
                    variant={transport === mode ? "default" : "outline"}
                    onClick={() => setTransport(mode)}
                    className="gap-2"
                  >
                    <Icon className="h-4 w-4" /> {mode}
                  </Button>
                )
              })}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-1.5 block">
              Distance (km)
              {trip && <span className="text-muted-foreground font-normal ml-1">(auto-populated from trip)</span>}
            </label>
            <div className="flex gap-2">
              <Input
                type="number"
                min="1"
                placeholder="Enter distance in kilometers"
                value={distance}
                onChange={e => { setDistance(e.target.value); setError("") }}
                className={error ? "border-red-500" : ""}
              />
              <Button onClick={handleCalculate}>
                <Leaf className="mr-2 h-4 w-4" /> Calculate
              </Button>
            </div>
            {error && (
              <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                <AlertCircle className="h-3.5 w-3.5" /> {error}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Result */}
      {result && (
        <>
          {/* Main result */}
          <Card className="bg-gradient-to-br from-green-500/5 to-emerald-500/10 border-green-500/20">
            <CardContent className="pt-6">
              <div className="text-center mb-4">
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-1">
                  <Leaf className="h-4 w-4 text-green-500" />
                  Estimated CO₂ Emissions
                </div>
                <p className="text-5xl font-bold">{result.emissions.toFixed(1)}</p>
                <p className="text-sm text-muted-foreground">kg CO₂</p>
              </div>

              <div className="flex items-center justify-center gap-3 mb-2">
                <span className="text-sm text-muted-foreground">{result.transport}</span>
                <span className="text-muted-foreground">·</span>
                <span className="text-sm text-muted-foreground">{result.distance} km</span>
              </div>

              {ratingInfo && (
                <div className="text-center">
                  <Badge className={`text-sm px-3 py-1 ${ratingInfo.color} bg-${ratingInfo.color.replace('text-', '')}/10`}>
                    {ratingInfo.icon} {ratingInfo.label}
                  </Badge>
                </div>
              )}

              {/* Chart */}
              {showChart && (
                <div className="mt-6">
                  <div className="flex items-center gap-2 mb-3">
                    <BarChart3 className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">All Modes Comparison ({result.distance} km)</span>
                  </div>
                  <div className="h-60">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={result.allModes.map(m => ({ name: m.mode, emissions: Math.round(m.emissions * 10) / 10 }))}>
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip formatter={(val: number) => [`${val} kg CO₂`, 'Emissions']} />
                        <Bar dataKey="emissions" radius={[6, 6, 0, 0]}>
                          {result.allModes.map((_, i) => (
                            <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Green Alternatives */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Leaf className="h-5 w-5 text-green-500" />
                Green Alternatives
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="rounded-lg bg-muted/50 p-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">Current: {result.transport}</span>
                </div>
                <span className="text-sm font-bold">{result.emissions.toFixed(1)} kg CO₂</span>
              </div>
              {result.alternatives.map(alt => {
                const Icon = TRANSPORT_ICONS[alt.mode] || Leaf
                return (
                  <div key={alt.mode} className="flex items-start gap-3 p-3 rounded-lg bg-green-500/5 border border-green-500/10">
                    <Icon className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                    <div className="flex-1">
                      <p className="font-medium text-sm">{alt.mode}</p>
                      <p className="text-sm text-muted-foreground">{alt.emissions.toFixed(1)} kg CO₂</p>
                    </div>
                    <Badge variant="outline" className="text-xs bg-green-500/10 text-green-600 border-green-500/20">
                      <ArrowRight className="h-3 w-3 mr-1 inline" />
                      Save {alt.savings.toFixed(1)} kg ({alt.savingsPercent.toFixed(0)}%)
                    </Badge>
                  </div>
                )
              })}
            </CardContent>
          </Card>

          {/* Recalculate */}
          <Button variant="outline" className="w-full" onClick={() => {
            setResult(null); setShowChart(false)
            if (tripId) localStorage.removeItem('travelplanner_carbon_' + tripId)
          }}>
            Reset
          </Button>
        </>
      )}
    </div>
  )
}
