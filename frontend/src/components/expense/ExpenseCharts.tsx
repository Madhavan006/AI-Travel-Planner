import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, LineChart, Line } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs"

const COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"]

interface ExpenseChartsProps {
  expenses: any[]
}

export function ExpenseCharts({ expenses }: ExpenseChartsProps) {
  const categoryTotals = expenses.reduce((acc: any, exp: any) => {
    acc[exp.category] = (acc[exp.category] || 0) + exp.amount
    return acc
  }, {})

  const pieData = Object.entries(categoryTotals).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value: value as number
  }))

  const dailyTotals = expenses.reduce((acc: any, exp: any) => {
    const date = new Date(exp.date).toLocaleDateString()
    acc[date] = (acc[date] || 0) + exp.amount
    return acc
  }, {})

  const barData = Object.entries(dailyTotals).map(([date, amount]) => ({
    date,
    amount: amount as number
  }))

  const cumulativeData = barData.reduce((acc: any[], item, i) => {
    const prevTotal = i > 0 ? acc[i - 1].total : 0
    acc.push({ ...item, total: prevTotal + item.amount })
    return acc
  }, [])

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border rounded-lg p-2 shadow-lg text-sm">
          <p className="font-medium">{label}</p>
          {payload.map((entry: any, i: number) => (
            <p key={i} style={{ color: entry.color }}>${entry.value.toFixed(2)}</p>
          ))}
        </div>
      )
    }
    return null
  }

  return (
    <Card>
      <CardHeader><CardTitle>Expense Analytics</CardTitle></CardHeader>
      <CardContent>
        <Tabs defaultValue="pie">
          <TabsList className="w-full">
            <TabsTrigger value="pie" className="flex-1">Categories</TabsTrigger>
            <TabsTrigger value="bar" className="flex-1">Daily</TabsTrigger>
            <TabsTrigger value="line" className="flex-1">Trend</TabsTrigger>
          </TabsList>

          <TabsContent value="pie" className="mt-4">
            {pieData.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData.map((_: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">No expense data</p>
            )}
          </TabsContent>

          <TabsContent value="bar" className="mt-4">
            {barData.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData}>
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">No expense data</p>
            )}
          </TabsContent>

          <TabsContent value="line" className="mt-4">
            {cumulativeData.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={cumulativeData}>
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line type="monotone" dataKey="total" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">No expense data</p>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
