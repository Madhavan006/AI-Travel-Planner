import { useState, useEffect, useCallback } from "react"
import { useParams } from "react-router-dom"
import { Calendar, DollarSign, Plus, Trash2, AlertCircle, Save } from "lucide-react"
import { Button } from "../components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card"
import { Badge } from "../components/ui/badge"
import { Skeleton } from "../components/ui/skeleton"
import { Input } from "../components/ui/input"
import { Textarea } from "../components/ui/textarea"
import { tripsApi } from "../services/api"
import { useToast } from "../components/ui/use-toast"
import { getItinerary, saveItinerary } from "../utils/dataStore"

interface Activity {
  id: string
  time: string
  title: string
  description: string
  cost: number
  category: string
}

interface DayPlan {
  date: string
  day_number: number
  activities: Activity[]
  notes: string
}

const SAMPLE_ACTIVITIES: Record<string, { time: string; title: string; description: string; category: string }[]> = {
  morning: [
    { time: "08:00", title: "Breakfast at Local Cafe", description: "Start the day with local cuisine", category: "food" },
    { time: "09:30", title: "Visit Main Attraction", description: "Explore the top-rated landmark", category: "attraction" },
    { time: "11:00", title: "Walking Tour", description: "Guided walk through the city center", category: "attraction" },
  ],
  afternoon: [
    { time: "12:30", title: "Lunch at Popular Restaurant", description: "Try the local specialty", category: "food" },
    { time: "14:00", title: "Museum Visit", description: "Discover the local history and culture", category: "culture" },
    { time: "15:30", title: "Shopping at Local Market", description: "Browse for souvenirs and crafts", category: "shopping" },
  ],
  evening: [
    { time: "18:00", title: "Dinner at Rooftop Restaurant", description: "Enjoy dinner with a view", category: "food" },
    { time: "20:00", title: "Evening Walk", description: "Stroll through the illuminated streets", category: "entertainment" },
    { time: "21:30", title: "Nightlife Experience", description: "Visit a local bar or live music venue", category: "entertainment" },
  ],
}

function generateDayPlan(dayNumber: number, date: string): DayPlan {
  const activities: Activity[] = []
  const periods = ["morning", "afternoon", "evening"]
  for (const period of periods) {
    const pool = SAMPLE_ACTIVITIES[period] || []
    const picked = pool.slice(0, 2)
    for (const a of picked) {
      activities.push({ ...a, id: crypto.randomUUID(), cost: Math.round(Math.random() * 50 + 10) })
    }
  }
  return { date, day_number: dayNumber, activities, notes: "" }
}

export default function ItineraryPage() {
  const { tripId } = useParams()
  const [days, setDays] = useState<DayPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedDay, setSelectedDay] = useState(0)
  const [tripData, setTripData] = useState<any>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const { toast } = useToast()

  // Load trip data
  useEffect(() => {
    if (!tripId) return
    tripsApi.getTrip(tripId)
      .then(setTripData)
      .catch(() => {})
  }, [tripId])

  // Load from data store
  useEffect(() => {
    if (!tripId) return
    setLoading(true)
    const stored = getItinerary(tripId)
    if (stored.length > 0) {
      setDays(stored)
    }
    setLoading(false)
  }, [tripId])

  // Auto-generate if no stored data and trip data loaded
  useEffect(() => {
    if (!tripData || !tripId || days.length > 0 || loading) return
    const stored = getItinerary(tripId)
    if (stored.length > 0) return
    const startDate = tripData.start_date?.split("T")[0]
    const endDate = tripData.end_date?.split("T")[0]
    if (!startDate || !endDate) return
    const duration = Math.max(1, Math.round((new Date(endDate).getTime() - new Date(startDate).getTime()) / (86400000)) + 1)
    const generated: DayPlan[] = []
    for (let i = 0; i < Math.min(duration, 7); i++) {
      const d = new Date(startDate)
      d.setDate(d.getDate() + i)
      generated.push(generateDayPlan(i + 1, d.toISOString().split("T")[0]))
    }
    setDays(generated)
    saveItinerary(tripId, generated)
    toast({ title: `Itinerary created for ${tripData.destination}`, description: `${generated.length} days planned` })
  }, [tripData, tripId, days.length, loading, toast])

  const handleSave = useCallback(() => {
    if (!tripId) return
    const newErrors: Record<string, string> = {}

    // Validate each day
    days.forEach((day, di) => {
      if (!day.date) newErrors[`day_${di}_date`] = "Date is required"
      day.activities.forEach((act, ai) => {
        if (!act.title.trim()) newErrors[`day_${di}_act_${ai}_title`] = "Activity title is required"
        if (!act.time.trim()) newErrors[`day_${di}_act_${ai}_time`] = "Time is required"
      })
    })

    if (days.length === 0) {
      newErrors.general = "At least one day with activities is required"
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      const msgs = Object.values(newErrors)
      toast({ title: "Validation failed", description: msgs[0], variant: "destructive" })
      return
    }

    setErrors({})
    saveItinerary(tripId, days)
    toast({ title: "Itinerary saved!", description: `${days.length} days, ${days.reduce((s, d) => s + d.activities.length, 0)} activities` })
  }, [tripId, days, toast])

  const handleAddDay = useCallback(() => {
    if (!tripData) return
    const dayNum = days.length + 1
    const lastDate = days[days.length - 1]?.date
    let nextDate = ""
    if (lastDate) {
      const d = new Date(lastDate)
      d.setDate(d.getDate() + 1)
      nextDate = d.toISOString().split("T")[0]
    } else if (tripData.start_date) {
      nextDate = tripData.start_date.split("T")[0]
    }
    const newDay = generateDayPlan(dayNum, nextDate)
    setDays(prev => [...prev, newDay])
    setSelectedDay(days.length)
  }, [days, tripData])

  const handleRemoveDay = useCallback((index: number) => {
    setDays(prev => prev.filter((_, i) => i !== index))
    setSelectedDay(prev => Math.min(prev, days.length - 2))
  }, [days.length])

  const handleAddActivity = useCallback((dayIndex: number) => {
    const newAct: Activity = {
      id: crypto.randomUUID(),
      time: "12:00",
      title: "",
      description: "",
      cost: 0,
      category: "other",
    }
    setDays(prev => prev.map((d, i) =>
      i === dayIndex ? { ...d, activities: [...d.activities, newAct] } : d
    ))
  }, [])

  const handleRemoveActivity = useCallback((dayIndex: number, actIndex: number) => {
    setDays(prev => prev.map((d, i) =>
      i === dayIndex ? { ...d, activities: d.activities.filter((_, ai) => ai !== actIndex) } : d
    ))
  }, [])

  const handleUpdateActivity = useCallback((dayIndex: number, actIndex: number, field: keyof Activity, value: any) => {
    setDays(prev => prev.map((d, i) =>
      i === dayIndex ? {
        ...d,
        activities: d.activities.map((a, ai) =>
          ai === actIndex ? { ...a, [field]: value } : a
        )
      } : d
    ))
  }, [])

  const handleUpdateDayNotes = useCallback((dayIndex: number, notes: string) => {
    setDays(prev => prev.map((d, i) => i === dayIndex ? { ...d, notes } : d))
  }, [])

  const handleUpdateDayDate = useCallback((dayIndex: number, date: string) => {
    setDays(prev => prev.map((d, i) => i === dayIndex ? { ...d, date } : d))
    setErrors(prev => { const next = { ...prev }; delete next[`day_${dayIndex}_date`]; return next })
  }, [])

  const totalCost = days.reduce((s, d) => s + d.activities.reduce((as, a) => as + (a.cost || 0), 0), 0)

  if (loading) {
    return (
      <div className="space-y-4 p-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="px-6 pt-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Trip Itinerary</h1>
          <p className="text-muted-foreground mt-1">
            {tripData ? `${tripData.destination} — ${days.length} days planned` : "Plan your trip day by day"}
            {days.length > 0 && <span className="ml-2">· Total: ${totalCost.toFixed(0)}</span>}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap justify-end">
          {days.length > 0 && (
            <>
              <Button variant="outline" size="sm" onClick={handleAddDay}>
                <Plus className="mr-1.5 h-4 w-4" /> Add Day
              </Button>
              <Button size="sm" onClick={handleSave}>
                <Save className="mr-1.5 h-4 w-4" /> Save Itinerary
              </Button>
            </>
          )}
        </div>
      </div>

      {errors.general && (
        <div className="px-6">
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="flex items-center gap-3 py-3">
              <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
              <p className="text-sm text-red-600 dark:text-red-400">{errors.general}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {days.length === 0 ? (
        <div className="px-6">
          <Card>
            <CardContent className="py-12 text-center">
              <Calendar className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h2 className="text-xl font-semibold text-foreground mb-2">No Itinerary Yet</h2>
              <p className="text-muted-foreground mb-6">
                {tripData
                  ? `Create a day-by-day itinerary for ${tripData.destination}`
                  : "Please create or select a trip first."}
              </p>
              <Button size="lg" onClick={handleAddDay} disabled={!tripData}>
                <Plus className="mr-2 h-5 w-5" /> Create First Day
              </Button>
            </CardContent>
          </Card>
        </div>
      ) : (
        <>
          <div className="px-6 flex gap-2 overflow-x-auto pb-2">
            {days.map((day, i) => (
              <Button
                key={i}
                variant={selectedDay === i ? "default" : "outline"}
                onClick={() => setSelectedDay(i)}
                className="shrink-0"
              >
                Day {day.day_number}
                <Badge variant="secondary" className="ml-2 text-xs">
                  {day.activities.length}
                </Badge>
              </Button>
            ))}
            <Button variant="ghost" size="icon" onClick={handleAddDay} className="shrink-0">
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          <div className="px-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <Card>
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-foreground">Day {days[selectedDay]?.day_number}</h3>
                      <div className="flex items-center gap-2">
                        <Input
                          type="date"
                          value={days[selectedDay]?.date || ""}
                          onChange={e => handleUpdateDayDate(selectedDay, e.target.value)}
                          className="w-40 text-sm"
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-red-400 hover:text-red-300 h-8 w-8"
                          onClick={() => handleRemoveDay(selectedDay)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    {errors[`day_${selectedDay}_date`] && (
                      <p className="text-xs text-red-500 mb-2">{errors[`day_${selectedDay}_date`]}</p>
                    )}

                    <div className="space-y-2">
                      {days[selectedDay]?.activities.map((act, ai) => {
                        const titleErr = errors[`day_${selectedDay}_act_${ai}_title`]
                        const timeErr = errors[`day_${selectedDay}_act_${ai}_time`]
                        return (
                          <Card key={act.id} className="border border-border bg-muted/20">
                            <CardContent className="p-3 space-y-2">
                              <div className="flex items-center gap-2">
                                <Input
                                  type="time"
                                  value={act.time}
                                  onChange={e => handleUpdateActivity(selectedDay, ai, "time", e.target.value)}
                                  className={`w-28 text-sm ${timeErr ? "border-red-500" : ""}`}
                                />
                                <Input
                                  value={act.title}
                                  onChange={e => {
                                    handleUpdateActivity(selectedDay, ai, "title", e.target.value)
                                    setErrors(prev => { const n = { ...prev }; delete n[`day_${selectedDay}_act_${ai}_title`]; return n })
                                  }}
                                  placeholder="Activity title*"
                                  className={`flex-1 text-sm ${titleErr ? "border-red-500" : ""}`}
                                />
                                <div className="relative w-20">
                                  <DollarSign className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                                  <Input
                                    type="number"
                                    min="0"
                                    value={act.cost}
                                    onChange={e => handleUpdateActivity(selectedDay, ai, "cost", Number(e.target.value))}
                                    className="pl-6 text-sm"
                                  />
                                </div>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-red-400 hover:text-red-300 h-8 w-8 shrink-0"
                                  onClick={() => handleRemoveActivity(selectedDay, ai)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                              {(titleErr || timeErr) && (
                                <p className="text-xs text-red-500">{titleErr || timeErr}</p>
                              )}
                              <Textarea
                                value={act.description}
                                onChange={e => handleUpdateActivity(selectedDay, ai, "description", e.target.value)}
                                placeholder="Description (optional)"
                                className="text-sm min-h-[60px]"
                              />
                            </CardContent>
                          </Card>
                        )
                      })}
                    </div>

                    <Button
                      variant="ghost"
                      className="w-full mt-3 text-muted-foreground hover:text-foreground border border-dashed border-border"
                      onClick={() => handleAddActivity(selectedDay)}
                    >
                      <Plus className="mr-2 h-4 w-4" /> Add Activity
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-4">
                    <h4 className="text-sm font-medium text-foreground mb-2">Day Notes</h4>
                    <Textarea
                      value={days[selectedDay]?.notes || ""}
                      onChange={e => handleUpdateDayNotes(selectedDay, e.target.value)}
                      placeholder="Add notes for this day (weather, tips, etc.)"
                      className="text-sm min-h-[80px]"
                    />
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-4">
                <Card>
                  <CardHeader><CardTitle className="text-lg">Day Summary</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Activities</span>
                      <span className="text-sm font-medium text-foreground">{days[selectedDay]?.activities.length || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Date</span>
                      <span className="text-sm font-medium text-foreground">{days[selectedDay]?.date || "Not set"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Day Cost</span>
                      <span className="text-sm font-medium text-foreground">
                        ${days[selectedDay]?.activities.reduce((s, a) => s + (a.cost || 0), 0).toFixed(0)}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-border">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Total Trip Cost</span>
                        <span className="text-sm font-bold text-foreground">${totalCost.toFixed(0)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader><CardTitle className="text-lg">Quick Actions</CardTitle></CardHeader>
                  <CardContent className="space-y-2">
                    <Button variant="outline" className="w-full justify-start" onClick={() => handleAddActivity(selectedDay)}>
                      <Plus className="mr-2 h-4 w-4" /> Add Activity
                    </Button>
                    <Button variant="outline" className="w-full justify-start" onClick={handleAddDay}>
                      <Plus className="mr-2 h-4 w-4" /> Add Day
                    </Button>
                    <Button className="w-full justify-start" onClick={handleSave}>
                      <Save className="mr-2 h-4 w-4" /> Save Itinerary
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
