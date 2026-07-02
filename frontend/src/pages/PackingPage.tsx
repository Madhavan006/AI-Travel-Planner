import { useState, useEffect, useMemo, useCallback } from "react"
import { useParams } from "react-router-dom"
import { Luggage, Sparkles, Check, Plus, RotateCw, RefreshCw } from "lucide-react"
import { Button } from "../components/ui/button"
import { Card, CardContent } from "../components/ui/card"
import { Input } from "../components/ui/input"
import { Separator } from "../components/ui/separator"
import { Skeleton } from "../components/ui/skeleton"
import { tripsApi } from "../services/api"
import { useToast } from "../components/ui/use-toast"
import { generatePackingItems, type PackingItem } from "../utils/packingGenerator"
import { getPackingItems, savePackingItems, getPackingSelections, savePackingSelections } from "../utils/dataStore"

const CATEGORIES = ["Documents", "Electronics", "Clothing", "Health & Safety", "Travel Essentials"]

const CATEGORY_COLORS: Record<string, string> = {
  "Documents": "border-l-blue-500",
  "Electronics": "border-l-purple-500",
  "Clothing": "border-l-green-500",
  "Health & Safety": "border-l-red-500",
  "Travel Essentials": "border-l-yellow-500",
}

export default function PackingPage() {
  const { tripId } = useParams()
  const [packingList, setPackingList] = useState<{ items: PackingItem[] } | null>(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [customItem, setCustomItem] = useState("")
  const [customCategory, setCustomCategory] = useState("Travel Essentials")
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [tripData, setTripData] = useState<any>(null)
  const [tripLoading, setTripLoading] = useState(true)
  const { toast } = useToast()

  // Load trip data
  useEffect(() => {
    if (!tripId) return
    setTripLoading(true)
    tripsApi.getTrip(tripId)
      .then(setTripData)
      .catch(() => { /* trip not found, that's ok */ })
      .finally(() => setTripLoading(false))
  }, [tripId])

  // Load selections from dataStore
  useEffect(() => {
    if (!tripId) return
    const sel = getPackingSelections(tripId)
    setSelected(new Set(sel))
  }, [tripId])

  // Save selections to dataStore
  useEffect(() => {
    if (!tripId) return
    savePackingSelections(tripId, [...selected])
  }, [selected, tripId])

  // Load packing items from dataStore on mount
  useEffect(() => {
    if (!tripId) return
    setLoading(true)
    const stored = getPackingItems(tripId)
    if (Array.isArray(stored) && stored.length > 0) {
      setPackingList({ items: stored })
      setLoading(false)
    } else {
      setLoading(false)
    }
  }, [tripId])

  const items = useMemo(() => {
    const list = packingList?.items || []
    const byCategory: Record<string, any[]> = {}
    CATEGORIES.forEach(c => { byCategory[c] = [] })
    const uncategorized: any[] = []
    list.forEach((item: any) => {
      const cat = item.category || "Travel Essentials"
      if (byCategory[cat]) byCategory[cat].push(item)
      else uncategorized.push(item)
    })
    return { byCategory, uncategorized }
  }, [packingList])

  const totalItems = useMemo(() => packingList?.items?.length || 0, [packingList])

  const checkedCount = useMemo(() => {
    const list = packingList?.items || []
    return list.filter((item: any) => selected.has(item.name)).length
  }, [packingList, selected])

  const progress = totalItems > 0 ? (checkedCount / totalItems) * 100 : 0

  const handleToggle = useCallback((itemName: string) => {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(itemName)) next.delete(itemName)
      else next.add(itemName)
      return next
    })
  }, [])

  const handleSelectAll = useCallback(() => {
    const names = (packingList?.items || []).map((i: any) => i.name)
    setSelected(new Set(names))
  }, [packingList])

  const handleClearAll = useCallback(() => {
    setSelected(new Set())
  }, [])

  const doGenerate = useCallback(() => {
    if (!tripId) return
    if (!tripData && !tripLoading) {
      toast({ title: "Please create or select a trip before generating a packing list.", variant: "default" })
      return
    }
    setGenerating(true)
    // Simulate brief generation delay for UX
    setTimeout(() => {
      try {
        const dest = tripData?.destination || "Unknown"
        const { items: generated, autoSelectNames } = generatePackingItems({
          destination: dest,
          start_date: tripData?.start_date,
          end_date: tripData?.end_date,
          travel_style: tripData?.travel_style,
          budget: tripData?.budget,
          interests: tripData?.interests,
        })
        const newList = { items: generated }
        setPackingList(newList)
        setSelected(new Set(autoSelectNames))
        savePackingItems(tripId, generated)
        savePackingSelections(tripId, [...autoSelectNames])
        toast({ title: `Packing list generated for ${dest}!`, description: `${autoSelectNames.length} items pre-selected based on your trip` })
      } catch {
        toast({ title: "Failed to generate list", variant: "destructive" })
      } finally {
        setGenerating(false)
      }
    }, 800)
  }, [tripId, tripData, tripLoading, toast])

  const handleAddCustom = useCallback(() => {
    if (!customItem.trim() || !tripId) return
    const newItem: PackingItem = { name: customItem.trim(), category: customCategory, essential: false }
    setPackingList((prev: any) => {
      const items = [...(prev?.items || []), newItem]
      savePackingItems(tripId, items)
      return { items }
    })
    setCustomItem("")
    toast({ title: `Added "${newItem.name}" to ${customCategory}` })
  }, [customItem, customCategory, tripId, toast])

  if (loading || tripLoading) {
    return (
      <div className="space-y-4 p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-64" />
      </div>
    )
  }

  const hasItems = totalItems > 0

  return (
    <div className="space-y-6 pb-8">
      <div className="px-6 pt-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Packing Assistant</h1>
          <p className="text-muted-foreground mt-1">
            {tripData ? `${tripData.destination} — ${tripData.start_date?.split("T")[0] || ""}` : "Smart packing list for your trip"}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap justify-end">
          {hasItems && (
            <>
              <Button variant="outline" size="sm" onClick={handleClearAll}>
                <RotateCw className="mr-1.5 h-4 w-4" /> Clear
              </Button>
              <Button variant="outline" size="sm" onClick={handleSelectAll}>
                <Check className="mr-1.5 h-4 w-4" /> Select All
              </Button>
            </>
          )}
          <Button onClick={doGenerate} disabled={generating}>
            {hasItems ? <RefreshCw className="mr-2 h-4 w-4" /> : <Sparkles className="mr-2 h-4 w-4" />}
            {generating ? "Generating..." : hasItems ? "Regenerate" : "Generate List"}
          </Button>
        </div>
      </div>

      {generating && (
        <div className="px-6">
          <Card>
            <CardContent className="py-10 text-center">
              <div className="space-y-4">
                <Luggage className="h-12 w-12 mx-auto text-primary animate-bounce" />
                <p className="text-lg font-medium text-foreground">Generating packing recommendations...</p>
                <p className="text-sm text-muted-foreground">
                  Based on {tripData?.destination || "your trip"} — {tripData?.travel_style || "mixed"} style,{" "}
                  {tripData?.start_date && tripData?.end_date
                    ? `${Math.max(1, Math.round((new Date(tripData.end_date).getTime() - new Date(tripData.start_date).getTime()) / (1000 * 60 * 60 * 24)) + 1)} days`
                    : "planning"}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {!generating && !hasItems && (
        <div className="px-6">
          <Card>
            <CardContent className="py-12 text-center">
              <Luggage className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">No Packing List Yet</h3>
              <p className="text-muted-foreground mb-2">
                {tripData
                  ? `Generate a personalized packing list for ${tripData.destination}`
                  : "Please create or select a trip before generating a packing list."}
              </p>
              {tripData && (
                <p className="text-xs text-muted-foreground mb-4">
                  {tripData.travel_style ? `${tripData.travel_style} trip` : "Trip"} &middot;{" "}
                  {tripData.start_date && tripData.end_date
                    ? `${Math.max(1, Math.round((new Date(tripData.end_date).getTime() - new Date(tripData.start_date).getTime()) / (1000 * 60 * 60 * 24)) + 1)} days`
                    : "Duration not set"}
                  {tripData.budget ? ` &middot; $${tripData.budget.toLocaleString()} budget` : ""}
                </p>
              )}
              <Button size="lg" onClick={doGenerate} disabled={!tripData}>
                <Sparkles className="mr-2 h-5 w-5" /> Generate Now
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {hasItems && (
        <>
          <div className="px-6">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-foreground">Packing Progress: {checkedCount} / {totalItems} Items Packed</span>
                  <span className="text-sm text-muted-foreground">{Math.round(progress)}%</span>
                </div>
                <div className="w-full bg-secondary rounded-full h-3 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${progress}%`, background: progress === 100 ? "linear-gradient(90deg, #10B981, #34D399)" : "linear-gradient(90deg, #3B82F6, #8B5CF6)" }}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="px-6 space-y-4">
            {CATEGORIES.map(cat => {
              const catItems = items.byCategory[cat]
              if (!catItems?.length) return null
              const catChecked = catItems.filter((i: any) => selected.has(i.name)).length
              const catTotal = catItems.length
              return (
                <Card key={cat} className={`border-l-4 ${CATEGORY_COLORS[cat] || "border-l-muted"}`}>
                  <CardContent className="pt-4 pb-3">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold text-foreground text-sm">{cat}</h3>
                      <span className="text-xs text-muted-foreground">{catChecked}/{catTotal}</span>
                    </div>
                    <div className="space-y-0.5">
                      {catItems.map((item: any) => {
                        const isChecked = selected.has(item.name)
                        return (
                          <button
                            key={item.name}
                            type="button"
                            onClick={() => handleToggle(item.name)}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all duration-200 hover:bg-muted/60 active:scale-[0.99] ${
                              isChecked
                                ? "bg-primary/5 ring-1 ring-primary/20"
                                : "hover:ring-1 hover:ring-border"
                            }`}
                          >
                            <div className={`flex items-center justify-center w-5 h-5 rounded border-2 shrink-0 transition-all duration-200 ${
                              isChecked
                                ? "bg-primary border-primary text-primary-foreground scale-110"
                                : "border-muted-foreground/40"
                            }`}>
                              {isChecked && <Check className="h-3.5 w-3.5" />}
                            </div>
                            <span className={`flex-1 text-sm transition-all duration-200 ${
                              isChecked ? "text-foreground font-medium" : "text-foreground"
                            }`}>
                              {item.name}
                            </span>
                            {item.essential && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-yellow-500/10 text-yellow-600 border border-yellow-500/20 shrink-0">
                                Essential
                              </span>
                            )}
                          </button>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>
              )
            })}

            {items.uncategorized.length > 0 && (
              <Card>
                <CardContent className="pt-4 pb-3">
                  <h3 className="font-semibold text-foreground mb-2 text-sm">Other Items</h3>
                  {items.uncategorized.map((item: any) => {
                    const isChecked = selected.has(item.name)
                    return (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => handleToggle(item.name)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all duration-200 hover:bg-muted/60 active:scale-[0.99] ${
                          isChecked ? "bg-primary/5 ring-1 ring-primary/20" : "hover:ring-1 hover:ring-border"
                        }`}
                      >
                        <div className={`flex items-center justify-center w-5 h-5 rounded border-2 shrink-0 transition-all duration-200 ${
                          isChecked ? "bg-primary border-primary text-primary-foreground scale-110" : "border-muted-foreground/40"
                        }`}>
                          {isChecked && <Check className="h-3.5 w-3.5" />}
                        </div>
                        <span className={`flex-1 text-sm ${isChecked ? "text-foreground font-medium" : "text-foreground"}`}>
                          {item.name}
                        </span>
                      </button>
                    )
                  })}
                </CardContent>
              </Card>
            )}
          </div>

          <Separator className="px-6" />

          <div className="px-6">
            <Card>
              <CardContent className="pt-4">
                <h3 className="text-sm font-semibold text-foreground mb-3">Add Custom Item</h3>
                <div className="flex gap-2">
                  <Input
                    placeholder="Item name..."
                    value={customItem}
                    onChange={e => setCustomItem(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter") handleAddCustom() }}
                    className="flex-1"
                  />
                  <select
                    value={customCategory}
                    onChange={e => setCustomCategory(e.target.value)}
                    className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground w-40"
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <Button variant="default" onClick={handleAddCustom} disabled={!customItem.trim()}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}
