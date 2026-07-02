import { useState, useEffect } from "react"
import { useParams } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { format, parseISO } from "date-fns"
import { Sun, Cloud, CloudRain, CloudSnow, Droplets, Wind, Umbrella, RefreshCw, MapPin } from "lucide-react"
import { Card, CardContent } from "../components/ui/card"
import { Button } from "../components/ui/button"
import { Skeleton } from "../components/ui/skeleton"
import { getForecast, adjustItineraryForWeather, tripsApi } from "../services/api"
import { useToast } from "../components/ui/use-toast"

const getWeatherIcon = (condition: string) => {
  const c = condition?.toLowerCase() || ""
  if (c.includes("sun") || c.includes("clear")) return <Sun className="h-8 w-8 text-yellow-500" />
  if (c.includes("cloud")) return <Cloud className="h-8 w-8 text-gray-400" />
  if (c.includes("rain") || c.includes("drizzle")) return <CloudRain className="h-8 w-8 text-blue-400" />
  if (c.includes("snow")) return <CloudSnow className="h-8 w-8 text-blue-200" />
  return <Sun className="h-8 w-8 text-yellow-500" />
}

export default function WeatherPage() {
  const { tripId } = useParams()
  const [forecast, setForecast] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [adjusting, setAdjusting] = useState(false)
  const { toast } = useToast()

  const { data: trip } = useQuery({
    queryKey: ['trip', tripId],
    queryFn: () => tripsApi.getTrip(tripId!),
    enabled: !!tripId,
  })

  useEffect(() => {
    if (trip) loadWeather()
  }, [trip])

  const loadWeather = async () => {
    try {
      setLoading(true)
      const data = await getForecast({
        destination: trip.destination,
        start_date: trip.start_date?.split("T")[0],
        end_date: trip.end_date?.split("T")[0],
      })
      setForecast(data.forecast || [])
    } catch (err) {
      toast({ title: "Error loading weather data", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  const handleAdjustItinerary = async () => {
    try {
      setAdjusting(true)
      const data = await getForecast({
        destination: trip.destination,
        start_date: trip.start_date?.split("T")[0],
        end_date: trip.end_date?.split("T")[0],
      })
      await adjustItineraryForWeather({ trip_id: tripId, forecast: data.forecast || [] })
      toast({ title: "Itinerary adjusted for weather!" })
    } catch (err) {
      toast({ title: "Failed to adjust itinerary", variant: "destructive" })
    } finally {
      setAdjusting(false)
    }
  }

  if (!trip && loading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Weather</h1>
          <p className="text-muted-foreground mt-1">
            {trip ? <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {trip.destination}</span> : "Trip weather forecast"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={loadWeather}><RefreshCw className="mr-2 h-4 w-4" /> Refresh</Button>
          <Button onClick={handleAdjustItinerary} disabled={adjusting}>
            <Umbrella className="mr-2 h-4 w-4" />
            {adjusting ? "Adjusting..." : "Adjust Itinerary"}
          </Button>
        </div>
      </div>

      {!trip ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            <Sun className="h-12 w-12 mx-auto mb-2" />
            <p>Loading trip data...</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div>
            <h2 className="text-xl font-semibold text-foreground mb-4">
              {forecast.length}-Day Forecast
            </h2>
            {forecast.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                {forecast.map((day: any, i: number) => (
                  <Card key={i} className="hover:shadow-md transition-shadow">
                    <CardContent className="pt-4 text-center">
                      <p className="text-sm font-medium text-foreground">
                        {format(parseISO(day.date), "MMM d")}
                      </p>
                      <div className="my-3">{getWeatherIcon(day.condition)}</div>
                      <p className="text-2xl font-bold text-foreground">{Math.round(day.temperature_high)}°</p>
                      <p className="text-sm text-muted-foreground">{Math.round(day.temperature_low)}°</p>
                      <p className="text-xs capitalize mt-1 text-foreground">{day.condition}</p>
                      <div className="flex justify-center gap-3 mt-2 text-xs text-muted-foreground">
                        {day.precipitation_chance != null && (
                          <span className="flex items-center gap-1">
                            <Droplets className="h-3 w-3 text-blue-400" />
                            {Math.round(day.precipitation_chance)}%
                          </span>
                        )}
                        {day.humidity != null && (
                          <span className="flex items-center gap-1">
                            <Wind className="h-3 w-3 text-teal-400" />
                            {Math.round(day.humidity)}%
                          </span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  <Cloud className="h-12 w-12 mx-auto mb-2" />
                  <p>No forecast data available</p>
                </CardContent>
              </Card>
            )}
          </div>
        </>
      )}
    </div>
  )
}
