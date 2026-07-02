import { useState, useEffect } from "react"
import { MapPin, Star, Users, DollarSign, ThumbsUp, Compass, ExternalLink } from "lucide-react"
import { Card, CardContent } from "../components/ui/card"
import { Button } from "../components/ui/button"
import { Badge } from "../components/ui/badge"
import { Input } from "../components/ui/input"
import { Skeleton } from "../components/ui/skeleton"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select"
import { getHiddenGems } from "../services/api"
import { useToast } from "../components/ui/use-toast"

export default function HiddenGemsPage() {
  const [gems, setGems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [city, setCity] = useState("")
  const [category, setCategory] = useState("all")
  const { toast } = useToast()

  useEffect(() => {
    loadGems()
  }, [category])

  const loadGems = async () => {
    try {
      setLoading(true)
      const data = await getHiddenGems({ city: city || undefined, category: category !== "all" ? category : undefined })
      setGems(data)
    } catch (err) {
      toast({ title: "Error loading hidden gems", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  const getPriceIndicator = (level: number) => "$".repeat(level) || "$"

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-48" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Hidden Gems</h1>
          <p className="text-muted-foreground mt-1">Discover less crowded, student-friendly places</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Input
          placeholder="City name"
          value={city}
          onChange={e => setCity(e.target.value)}
          className="max-w-xs"
        />
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="attraction">Attractions</SelectItem>
            <SelectItem value="restaurant">Restaurants</SelectItem>
            <SelectItem value="cafe">Cafes</SelectItem>
            <SelectItem value="park">Parks</SelectItem>
            <SelectItem value="museum">Museums</SelectItem>
            <SelectItem value="hostel">Hostels</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={loadGems}><Compass className="mr-2 h-4 w-4" /> Discover</Button>
      </div>

      {gems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {gems.map((place: any) => (
            <Card key={place.id} className="group hover:shadow-lg transition-all hover:-translate-y-1">
              <CardContent className="pt-4">
                <div className="flex justify-between items-start mb-3">
                  <Badge variant={place.isHiddenGem ? "secondary" : "outline"}>
                    {place.isHiddenGem ? "Hidden Gem 💎" : place.category}
                  </Badge>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-medium">{place.rating || "—"}</span>
                  </div>
                </div>
                <h3 className="font-semibold text-lg mb-1">{place.name}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{place.description}</p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {place.city}
                  </span>
                  <span className="flex items-center gap-1">
                    <DollarSign className="h-3 w-3" /> {getPriceIndicator(place.priceLevel)}
                  </span>
                  {place.isStudentFriendly && (
                    <Badge variant="default" className="text-xs">
                      <ThumbsUp className="h-3 w-3 mr-1" /> Student-friendly
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    <Users className="h-3 w-3 mr-1" /> {place.crowdLevel || "Quiet"}
                  </Badge>
                  <Button variant="ghost" size="icon" className="h-8 w-8 ml-auto" asChild>
                    <a href={`https://maps.google.com/?q=${place.latitude},${place.longitude}`} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Compass className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No hidden gems found</h3>
            <p className="text-muted-foreground">Try searching for a different city or category</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
