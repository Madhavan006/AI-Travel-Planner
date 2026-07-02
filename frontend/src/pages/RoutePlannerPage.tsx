import { useState } from "react"
import { useParams } from "react-router-dom"
import { MapPin, Navigation, Car, Footprints, Bike, Bus, Plus, X, GripVertical } from "lucide-react"
import { Button } from "../components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card"
import { Input } from "../components/ui/input"
import { Badge } from "../components/ui/badge"
import { Separator } from "../components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select"
import { optimizeRoute } from "../services/api"
import { useToast } from "../components/ui/use-toast"

const TRANSPORT_MODES = [
  { value: "driving", label: "Driving", icon: Car },
  { value: "walking", label: "Walking", icon: Footprints },
  { value: "transit", label: "Transit", icon: Bus },
  { value: "cycling", label: "Cycling", icon: Bike },
]

export default function RoutePlannerPage() {
  const { tripId } = useParams()
  const [start, setStart] = useState("")
  const [end, setEnd] = useState("")
  const [waypoints, setWaypoints] = useState<string[]>([])
  const [transportMode, setTransportMode] = useState("driving")
  const [optimizedRoute, setOptimizedRoute] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState("planner")
  const { toast } = useToast()

  const addWaypoint = () => setWaypoints([...waypoints, ""])

  const removeWaypoint = (index: number) => setWaypoints(waypoints.filter((_, i) => i !== index))

  const updateWaypoint = (index: number, value: string) => {
    const updated = [...waypoints]
    updated[index] = value
    setWaypoints(updated)
  }

  const handleOptimize = async () => {
    if (!start || !end) {
      toast({ title: "Please enter start and end locations", variant: "destructive" })
      return
    }
    try {
      setLoading(true)
      const data = await optimizeRoute(tripId!, {
        start,
        end,
        waypoints: waypoints.filter(w => w.trim()),
        transportMode
      })
      setOptimizedRoute(data)
      setActiveTab("results")
      toast({ title: "Route optimized!" })
    } catch (err) {
      toast({ title: "Failed to optimize route", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Route Planner</h1>
        <p className="text-muted-foreground mt-1">Optimize your travel routes to save time and money</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="planner">Planner</TabsTrigger>
          <TabsTrigger value="results" disabled={!optimizedRoute}>Results</TabsTrigger>
        </TabsList>

        <TabsContent value="planner" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle>Plan Your Route</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Start Location</label>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-green-500" />
                    <Input placeholder="e.g., Hotel name or address" value={start} onChange={e => setStart(e.target.value)} />
                  </div>
                </div>

                {waypoints.map((wp, i) => (
                  <div key={i}>
                    <label className="text-sm font-medium mb-1 block">Waypoint {i + 1}</label>
                    <div className="flex items-center gap-2">
                      <GripVertical className="h-4 w-4 text-muted-foreground" />
                      <Input placeholder="Stop location" value={wp} onChange={e => updateWaypoint(i, e.target.value)} />
                      <Button variant="ghost" size="icon" onClick={() => removeWaypoint(i)}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}

                <Button variant="outline" size="sm" onClick={addWaypoint}>
                  <Plus className="mr-2 h-4 w-4" /> Add Stop
                </Button>

                <div>
                  <label className="text-sm font-medium mb-1 block">End Location</label>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-red-500" />
                    <Input placeholder="Destination" value={end} onChange={e => setEnd(e.target.value)} />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-1 block">Transport Mode</label>
                  <Select value={transportMode} onValueChange={setTransportMode}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TRANSPORT_MODES.map(mode => (
                        <SelectItem key={mode.value} value={mode.value}>
                          <div className="flex items-center gap-2">
                            <mode.icon className="h-4 w-4" />
                            {mode.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button className="w-full" onClick={handleOptimize} disabled={loading}>
                  <Navigation className="mr-2 h-4 w-4" />
                  {loading ? "Optimizing..." : "Optimize Route"}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Route Map</CardTitle></CardHeader>
              <CardContent className="h-[400px] flex items-center justify-center bg-muted/30 rounded-lg">
                <div className="text-center text-muted-foreground">
                  <MapPin className="h-12 w-12 mx-auto mb-2" />
                  <p>Enter locations and optimize</p>
                  <p className="text-sm">to see your route on the map</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="results" className="space-y-4 mt-4">
          {optimizedRoute && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader><CardTitle>Optimized Route</CardTitle></CardHeader>
                  <CardContent>
                    <div className="h-[400px] bg-muted/30 rounded-lg flex items-center justify-center">
                      <div className="text-center">
                        <Navigation className="h-12 w-12 mx-auto text-primary mb-2" />
                        <p className="font-medium">Route visualization</p>
                        <p className="text-sm text-muted-foreground">Google Maps integration here</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-4">
                <Card>
                  <CardHeader><CardTitle>Route Summary</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Distance</span>
                      <span className="font-medium">{optimizedRoute.totalDistance || "—"}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Estimated Time</span>
                      <span className="font-medium">{optimizedRoute.totalDuration || "—"}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Transport Cost</span>
                      <span className="font-medium">${optimizedRoute.estimatedCost?.toFixed(2) || "—"}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Stops</span>
                      <span className="font-medium">{waypoints.filter(w => w.trim()).length + 2}</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader><CardTitle>Directions</CardTitle></CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {optimizedRoute.steps?.map((step: any, i: number) => (
                        <div key={i} className="flex items-start gap-3">
                          <Badge variant="outline" className="mt-0.5">{i + 1}</Badge>
                          <div>
                            <p className="text-sm">{step.instruction}</p>
                            <p className="text-xs text-muted-foreground">{step.distance} &middot; {step.duration}</p>
                          </div>
                        </div>
                      )) || (
                        <p className="text-sm text-muted-foreground">No directions available</p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {optimizedRoute.alternatives?.length > 0 && (
                  <Card>
                    <CardHeader><CardTitle>Alternatives</CardTitle></CardHeader>
                    <CardContent className="space-y-2">
                      {optimizedRoute.alternatives.map((alt: any, i: number) => (
                        <Button key={i} variant="outline" className="w-full justify-between">
                          <span>Route {i + 2}</span>
                          <span className="text-sm text-muted-foreground">{alt.distance} &middot; {alt.duration}</span>
                        </Button>
                      ))}
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
