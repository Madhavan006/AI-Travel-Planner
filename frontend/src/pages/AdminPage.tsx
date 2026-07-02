import { useState, useEffect } from "react"
import { Users, MapPin, BarChart3, TrendingUp, Trash2, Edit, Shield, Search } from "lucide-react"
import { Button } from "../components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card"
import { Badge } from "../components/ui/badge"
import { Input } from "../components/ui/input"
import { Skeleton } from "../components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select"
import { getUsers, deleteUser, getPlaces, addPlace, deletePlace, getAdminAnalytics } from "../services/api"
import { useToast } from "../components/ui/use-toast"

export default function AdminPage() {
  const [users, setUsers] = useState<any[]>([])
  const [places, setPlaces] = useState<any[]>([])
  const [analytics, setAnalytics] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [activeTab, setActiveTab] = useState("overview")
  const [newPlace, setNewPlace] = useState({ name: "", city: "", category: "attraction", description: "" })
  const [showAddPlace, setShowAddPlace] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    loadAll()
  }, [])

  const loadAll = async () => {
    try {
      setLoading(true)
      const [userData, placeData, analyticsData] = await Promise.all([
        getUsers(),
        getPlaces(),
        getAdminAnalytics()
      ])
      setUsers(userData)
      setPlaces(placeData)
      setAnalytics(analyticsData)
    } catch (err) {
      toast({ title: "Error loading admin data", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteUser = async (userId: string) => {
    try {
      await deleteUser(userId)
      setUsers(prev => prev.filter(u => u.id !== userId))
      toast({ title: "User deleted" })
    } catch (err) {
      toast({ title: "Failed to delete user", variant: "destructive" })
    }
  }

  const handleAddPlace = async () => {
    if (!newPlace.name || !newPlace.city) return
    try {
      const place = await addPlace(newPlace)
      setPlaces(prev => [...prev, place])
      setShowAddPlace(false)
      setNewPlace({ name: "", city: "", category: "attraction", description: "" })
      toast({ title: "Place added" })
    } catch (err) {
      toast({ title: "Failed to add place", variant: "destructive" })
    }
  }

  const handleDeletePlace = async (placeId: string) => {
    try {
      await deletePlace(placeId)
      setPlaces(prev => prev.filter(p => p.id !== placeId))
      toast({ title: "Place deleted" })
    } catch (err) {
      toast({ title: "Failed to delete", variant: "destructive" })
    }
  }

  const filteredUsers = users.filter(u =>
    u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const filteredPlaces = places.filter(p =>
    p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.city?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-24" /><Skeleton className="h-24" /><Skeleton className="h-24" />
        </div>
        <Skeleton className="h-64" />
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Shield className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Admin Panel</h1>
          </div>
          <p className="text-muted-foreground mt-1">Manage users, places, and view platform analytics</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Users</p>
                <p className="text-2xl font-bold">{analytics?.totalUsers || users.length}</p>
              </div>
              <Users className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Trips</p>
                <p className="text-2xl font-bold">{analytics?.activeTrips || 0}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Places</p>
                <p className="text-2xl font-bold">{places.length}</p>
              </div>
              <MapPin className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" /> Overview
          </TabsTrigger>
          <TabsTrigger value="users" className="flex items-center gap-2">
            <Users className="h-4 w-4" /> Users
          </TabsTrigger>
          <TabsTrigger value="places" className="flex items-center gap-2">
            <MapPin className="h-4 w-4" /> Places
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle>Platform Stats</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between"><span className="text-muted-foreground">Total Users</span><span className="font-medium">{analytics?.totalUsers || users.length}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Active Trips</span><span className="font-medium">{analytics?.activeTrips || 0}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Completed Trips</span><span className="font-medium">{analytics?.completedTrips || 0}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Total Places</span><span className="font-medium">{places.length}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">AI Itineraries Generated</span><span className="font-medium">{analytics?.aiGenerations || 0}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Buddy Matches</span><span className="font-medium">{analytics?.buddyMatches || 0}</span></div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Recent Activity</CardTitle></CardHeader>
              <CardContent>
                {analytics?.recentActivity?.length > 0 ? (
                  <div className="space-y-3">
                    {analytics.recentActivity.map((activity: any, i: number) => (
                      <div key={i} className="flex items-center gap-3 text-sm">
                        <div className="h-2 w-2 rounded-full bg-primary" />
                        <span>{activity.description}</span>
                        <span className="text-muted-foreground ml-auto text-xs">{activity.time}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-4">No recent activity</p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="users" className="mt-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search users..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <Badge variant="secondary">{filteredUsers.length} users</Badge>
          </div>
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b text-left text-sm text-muted-foreground">
                      <th className="p-3 font-medium">Name</th>
                      <th className="p-3 font-medium">Email</th>
                      <th className="p-3 font-medium">Role</th>
                      <th className="p-3 font-medium">Joined</th>
                      <th className="p-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map(user => (
                      <tr key={user.id} className="border-b last:border-0 hover:bg-muted/50">
                        <td className="p-3 font-medium">{user.name}</td>
                        <td className="p-3 text-sm text-muted-foreground">{user.email}</td>
                        <td className="p-3">
                          <Badge variant={user.isAdmin ? "default" : "secondary"}>
                            {user.isAdmin ? "Admin" : "User"}
                          </Badge>
                        </td>
                        <td className="p-3 text-sm text-muted-foreground">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </td>
                        <td className="p-3">
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Edit className="h-4 w-4" />
                            </Button>
                            {!user.isAdmin && (
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => handleDeleteUser(user.id)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {filteredUsers.length === 0 && (
                <p className="text-center py-8 text-muted-foreground">No users found</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="places" className="mt-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3 flex-1">
              <div className="relative max-w-sm flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search places..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Badge variant="secondary">{filteredPlaces.length} places</Badge>
            </div>
            <Dialog open={showAddPlace} onOpenChange={setShowAddPlace}>
              <DialogTrigger asChild>
                <Button>+ Add Place</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Add New Place</DialogTitle></DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Name</label>
                    <Input value={newPlace.name} onChange={e => setNewPlace(p => ({ ...p, name: e.target.value }))} />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">City</label>
                    <Input value={newPlace.city} onChange={e => setNewPlace(p => ({ ...p, city: e.target.value }))} />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Category</label>
                    <Select value={newPlace.category} onValueChange={v => setNewPlace(p => ({ ...p, category: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="attraction">Attraction</SelectItem>
                        <SelectItem value="restaurant">Restaurant</SelectItem>
                        <SelectItem value="accommodation">Accommodation</SelectItem>
                        <SelectItem value="cafe">Cafe</SelectItem>
                        <SelectItem value="park">Park</SelectItem>
                        <SelectItem value="museum">Museum</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Description</label>
                    <Input value={newPlace.description} onChange={e => setNewPlace(p => ({ ...p, description: e.target.value }))} />
                  </div>
                  <Button className="w-full" onClick={handleAddPlace}>Add Place</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b text-left text-sm text-muted-foreground">
                      <th className="p-3 font-medium">Name</th>
                      <th className="p-3 font-medium">City</th>
                      <th className="p-3 font-medium">Category</th>
                      <th className="p-3 font-medium">Rating</th>
                      <th className="p-3 font-medium">Hidden Gem</th>
                      <th className="p-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPlaces.map(place => (
                      <tr key={place.id} className="border-b last:border-0 hover:bg-muted/50">
                        <td className="p-3 font-medium">{place.name}</td>
                        <td className="p-3 text-sm">{place.city}</td>
                        <td className="p-3"><Badge variant="outline" className="capitalize">{place.category}</Badge></td>
                        <td className="p-3">{place.rating || "—"}</td>
                        <td className="p-3">{place.isHiddenGem ? "💎" : "—"}</td>
                        <td className="p-3">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => handleDeletePlace(place.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {filteredPlaces.length === 0 && (
                <p className="text-center py-8 text-muted-foreground">No places found</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
