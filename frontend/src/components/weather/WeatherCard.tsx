import { Sun, Cloud, CloudRain, CloudSnow, Wind, Droplets } from "lucide-react"
import { Card, CardContent } from "../ui/card"

interface WeatherCardProps {
  date: string
  high: number
  low: number
  condition: string
  precipitation?: number
  humidity?: number
  icon?: string
  compact?: boolean
}

export function WeatherCard({ date, high, low, condition, precipitation, humidity, compact }: WeatherCardProps) {
  const getIcon = () => {
    const c = condition?.toLowerCase() || ""
    if (c.includes("sun") || c.includes("clear")) return <Sun className={`${compact ? "h-5 w-5" : "h-8 w-8"} text-yellow-500`} />
    if (c.includes("cloud")) return <Cloud className={`${compact ? "h-5 w-5" : "h-8 w-8"} text-gray-500`} />
    if (c.includes("rain") || c.includes("drizzle")) return <CloudRain className={`${compact ? "h-5 w-5" : "h-8 w-8"} text-blue-500`} />
    if (c.includes("snow")) return <CloudSnow className={`${compact ? "h-5 w-5" : "h-8 w-8"} text-blue-200`} />
    return <Sun className={`${compact ? "h-5 w-5" : "h-8 w-8"} text-yellow-500`} />
  }

  if (compact) {
    return (
      <Card className="hover:bg-muted/50 cursor-pointer transition-colors">
        <CardContent className="p-3 text-center">
          <p className="text-xs font-medium mb-1">{new Date(date).toLocaleDateString("en-US", { weekday: "short" })}</p>
          <div className="my-1">{getIcon()}</div>
          <p className="text-sm font-bold">{high}°</p>
          <p className="text-xs text-muted-foreground">{low}°</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardContent className="pt-4 text-center">
        <p className="text-sm font-medium mb-2">
          {new Date(date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
        </p>
        <div className="my-2 flex justify-center">{getIcon()}</div>
        <p className="text-2xl font-bold">{high}°F</p>
        <p className="text-sm text-muted-foreground">{low}°F</p>
        <p className="text-xs capitalize mt-1">{condition}</p>
        <div className="flex justify-center gap-3 mt-2 text-xs text-muted-foreground">
          {precipitation !== undefined && (
            <span className="flex items-center gap-1">
              <Droplets className="h-3 w-3" /> {precipitation}%
            </span>
          )}
          {humidity !== undefined && (
            <span className="flex items-center gap-1">
              <Wind className="h-3 w-3" /> {humidity}%
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
