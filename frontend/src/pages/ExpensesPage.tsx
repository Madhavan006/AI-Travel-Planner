import { useState, useEffect } from "react"
import { useParams } from "react-router-dom"
import { Plus, Trash2, TrendingUp, TrendingDown, DollarSign, Wallet } from "lucide-react"
import { Button } from "../components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs"
import { Badge } from "../components/ui/badge"
import { Skeleton } from "../components/ui/skeleton"
import { Input } from "../components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../components/ui/accordion"
import { useToast } from "../components/ui/use-toast"
import { ExpenseCharts } from "../components/expense/ExpenseCharts"
import { getExpenses, addExpense, deleteExpense, getExpenseSummary, listenToUpdates } from "../utils/dataStore"

const CATEGORIES = ["accommodation", "food", "transport", "activities", "shopping", "misc"]

export default function ExpensesPage() {
  const { tripId } = useParams()
  const [expenses, setExpenses] = useState<any[]>([])
  const [summary, setSummary] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [newExpense, setNewExpense] = useState({ category: "food", amount: "", description: "", date: new Date().toISOString().split("T")[0] })
  const [activeTab, setActiveTab] = useState("overview")
  const { toast } = useToast()

  const loadData = () => {
    if (!tripId) return
    setLoading(true)
    const expData = getExpenses(tripId)
    setExpenses(expData)
    setSummary(getExpenseSummary(tripId))
    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [tripId])

  useEffect(() => {
    if (!tripId) return
    const unsub = listenToUpdates((detail: { entity?: string; tripId?: string }) => {
      if (detail.tripId === tripId || detail.entity === 'expenses') loadData()
    })
    return unsub
  }, [tripId])

  const handleAddExpense = () => {
    if (!newExpense.amount || !newExpense.category || !tripId) return
    addExpense(tripId, {
      category: newExpense.category,
      amount: parseFloat(newExpense.amount),
      description: newExpense.description,
      date: newExpense.date
    })
    toast({ title: "Expense added" })
    setNewExpense({ category: "food", amount: "", description: "", date: new Date().toISOString().split("T")[0] })
    loadData()
  }

  const handleDeleteExpense = (id: string) => {
    deleteExpense(id)
    toast({ title: "Expense deleted" })
    loadData()
  }

  const groupedExpenses = CATEGORIES.map(cat => ({
    category: cat,
    items: expenses.filter(e => e.category === cat),
    total: expenses.filter(e => e.category === cat).reduce((s, e) => s + e.amount, 0)
  })).filter(g => g.items.length > 0)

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
      <div>
        <h1 className="text-3xl font-bold">Expenses</h1>
        <p className="text-muted-foreground mt-1">Track and optimize your trip spending</p>
      </div>

      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Budget</p>
                  <p className="text-2xl font-bold">${(summary.total_budget || 0).toFixed(2)}</p>
                </div>
                <Wallet className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Spent</p>
                  <p className="text-2xl font-bold">${(summary.total_spent || 0).toFixed(2)}</p>
                </div>
                <DollarSign className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Remaining</p>
                  <p className={`text-2xl font-bold ${(summary.remaining || 0) >= 0 ? "text-green-600" : "text-red-600"}`}>
                    ${(summary.remaining || 0).toFixed(2)}
                  </p>
                </div>
                {(summary.remaining || 0) >= 0
                  ? <TrendingUp className="h-8 w-8 text-green-500" />
                  : <TrendingDown className="h-8 w-8 text-red-500" />
                }
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="add">Add Expense</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ExpenseCharts expenses={expenses} />
            <Card>
              <CardHeader><CardTitle>By Category</CardTitle></CardHeader>
              <CardContent>
                <Accordion type="multiple" className="w-full">
                  {groupedExpenses.map(group => (
                    <AccordionItem key={group.category} value={group.category}>
                      <AccordionTrigger>
                        <div className="flex items-center justify-between w-full pr-4">
                          <span className="capitalize">{group.category}</span>
                          <Badge variant="secondary">${group.total.toFixed(2)}</Badge>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="space-y-2">
                          {group.items.map((expense: any) => (
                            <div key={expense.id} className="flex items-center justify-between py-1">
                              <div>
                                <p className="text-sm font-medium">{expense.description || expense.category}</p>
                                <p className="text-xs text-muted-foreground">{new Date(expense.date).toLocaleDateString()}</p>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-sm">${expense.amount.toFixed(2)}</span>
                                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleDeleteExpense(expense.id)}>
                                  <Trash2 className="h-3 w-3 text-red-500" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
                {groupedExpenses.length === 0 && (
                  <p className="text-center text-muted-foreground py-4">No expenses yet</p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="add" className="space-y-4 mt-4">
          <Card className="max-w-md">
            <CardHeader><CardTitle>Add New Expense</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Category</label>
                <Select
                  value={newExpense.category}
                  onValueChange={v => setNewExpense(p => ({ ...p, category: v }))}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(cat => (
                      <SelectItem key={cat} value={cat} className="capitalize">{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Amount ($)</label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={newExpense.amount}
                  onChange={e => setNewExpense(p => ({ ...p, amount: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Description</label>
                <Input
                  placeholder="What was this for?"
                  value={newExpense.description}
                  onChange={e => setNewExpense(p => ({ ...p, description: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Date</label>
                <Input
                  type="date"
                  value={newExpense.date}
                  onChange={e => setNewExpense(p => ({ ...p, date: e.target.value }))}
                />
              </div>
              <Button className="w-full" onClick={handleAddExpense}>
                <Plus className="mr-2 h-4 w-4" /> Add Expense
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
