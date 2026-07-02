import { useState, useEffect } from "react"
import { Users, UserPlus, MessageCircle, Check, X, Compass, MapPin, Calendar, Heart } from "lucide-react"
import { Button } from "../components/ui/button"
import { Card, CardContent } from "../components/ui/card"
import { Badge } from "../components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs"
import { Skeleton } from "../components/ui/skeleton"
import { findMatches, sendRequest, respondToRequest, getMyMatches } from "../services/api"
import { useToast } from "../components/ui/use-toast"

export default function BuddiesPage() {
  const [matches, setMatches] = useState<any[]>([])
  const [myMatches, setMyMatches] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState<string | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    loadAll()
  }, [])

  const loadAll = async () => {
    try {
      setLoading(true)
      const [matchData, myData] = await Promise.all([
        findMatches(),
        getMyMatches()
      ])
      setMatches(matchData)
      setMyMatches(myData)
    } catch (err) {
      toast({ title: "Error loading buddies", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  const handleSendRequest = async (userId: string) => {
    try {
      setSending(userId)
      await sendRequest(userId)
      toast({ title: "Buddy request sent!" })
    } catch (err: any) {
      toast({ title: err.response?.data?.detail || "Failed to send request", variant: "destructive" })
    } finally {
      setSending(null)
    }
  }

  const handleRespond = async (matchId: string, status: "accepted" | "rejected") => {
    try {
      await respondToRequest(matchId, status)
      toast({ title: status === "accepted" ? "Buddy matched!" : "Request declined" })
      loadAll()
    } catch (err) {
      toast({ title: "Failed to respond", variant: "destructive" })
    }
  }

  const pendingRequests = myMatches.filter((m: any) => m.status === "pending")

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-40" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Travel Buddies</h1>
          <p className="text-muted-foreground mt-1">Find travel companions heading to the same destination</p>
        </div>
        {pendingRequests.length > 0 && (
          <Badge variant="default" className="text-sm px-3 py-1">
            {pendingRequests.length} pending request{pendingRequests.length !== 1 ? "s" : ""}
          </Badge>
        )}
      </div>

      <Tabs defaultValue="discover">
        <TabsList>
          <TabsTrigger value="discover" className="flex items-center gap-2">
            <Compass className="h-4 w-4" /> Discover
          </TabsTrigger>
          <TabsTrigger value="matches" className="flex items-center gap-2">
            <Users className="h-4 w-4" /> My Matches
            {myMatches.length > 0 && <Badge variant="secondary" className="ml-1">{myMatches.length}</Badge>}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="discover" className="mt-4">
          {matches.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {matches.map((match: any) => (
                <Card key={match.userId || match.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={match.avatarUrl} />
                        <AvatarFallback>{match.name?.[0] || "?"}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold truncate">{match.name}</h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                          <MapPin className="h-3 w-3" />
                          <span className="truncate">{match.destination}</span>
                        </div>
                        {match.travelDates && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            <span>{new Date(match.travelDates.start).toLocaleDateString()} - {new Date(match.travelDates.end).toLocaleDateString()}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    {match.matchScore && (
                      <div className="flex items-center gap-1 mt-3">
                        <Heart className="h-4 w-4 text-red-500 fill-red-500" />
                        <span className="text-sm font-medium">{Math.round(match.matchScore * 100)}% Match</span>
                      </div>
                    )}
                    {match.interests?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {match.interests.map((int: string, i: number) => (
                          <Badge key={i} variant="secondary" className="text-xs">{int}</Badge>
                        ))}
                      </div>
                    )}
                    <Button
                      className="w-full mt-4"
                      size="sm"
                      onClick={() => handleSendRequest(match.userId || match.id)}
                      disabled={sending === (match.userId || match.id)}
                    >
                      <UserPlus className="mr-2 h-4 w-4" />
                      {sending === (match.userId || match.id) ? "Sending..." : "Send Request"}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Users className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">No matches found</h3>
                <p className="text-muted-foreground">Plan a trip first to find travel buddies!</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="matches" className="mt-4">
          {myMatches.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {myMatches.map((match: any) => (
                <Card key={match.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={match.matchedUser?.avatarUrl} />
                        <AvatarFallback>{match.matchedUser?.name?.[0] || "?"}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <h3 className="font-semibold">{match.matchedUser?.name}</h3>
                        <Badge variant={match.status === "accepted" ? "default" : match.status === "pending" ? "secondary" : "outline"}>
                          {match.status}
                        </Badge>
                      </div>
                    </div>
                    {match.destination && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
                        <MapPin className="h-3 w-3" /> {match.destination}
                      </div>
                    )}
                    {match.status === "pending" && (
                      <div className="flex gap-2 mt-4">
                        <Button className="flex-1" size="sm" onClick={() => handleRespond(match.id, "accepted")}>
                          <Check className="mr-2 h-4 w-4" /> Accept
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleRespond(match.id, "rejected")}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                    {match.status === "accepted" && (
                      <Button variant="outline" className="w-full mt-4" size="sm">
                        <MessageCircle className="mr-2 h-4 w-4" /> Message
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Heart className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">No buddies yet</h3>
                <p className="text-muted-foreground">Discover travel buddies to match with!</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
