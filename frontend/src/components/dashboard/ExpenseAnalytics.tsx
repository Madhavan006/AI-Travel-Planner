import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { TrendingUp } from 'lucide-react'
import type { ExpenseAnalytics as ExpenseAnalyticsType } from '@/types'

interface ExpenseAnalyticsProps {
  data?: ExpenseAnalyticsType | null
  isLoading: boolean
}

const BAR_COLOR = '#3B82F6'

export default function ExpenseAnalytics({ data, isLoading }: ExpenseAnalyticsProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-44" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[250px] w-full rounded" />
        </CardContent>
      </Card>
    )
  }

  if (!data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg text-foreground">
            <TrendingUp className="h-5 w-5 text-primary" />
            Expense Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center gap-2 py-8 text-center">
            <TrendingUp className="h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No expense data available</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const chartData = Object.entries(data.category_comparison || {}).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    amount: value,
  }))

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg text-foreground">
          <TrendingUp className="h-5 w-5 text-primary" />
          Expense Analytics
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-4 grid grid-cols-3 gap-4 text-center text-sm">
          <div className="rounded-lg bg-muted/50 p-3">
            <p className="text-xs text-muted-foreground">Total Spent</p>
            <p className="mt-1 text-lg font-bold text-foreground">${data.total_expenses.toLocaleString()}</p>
          </div>
          <div className="rounded-lg bg-muted/50 p-3">
            <p className="text-xs text-muted-foreground">Daily Avg</p>
            <p className="mt-1 text-lg font-bold text-foreground">${data.average_daily.toLocaleString()}</p>
          </div>
          <div className="rounded-lg bg-muted/50 p-3">
            <p className="text-xs text-muted-foreground">Categories</p>
            <p className="mt-1 text-lg font-bold text-foreground">{Object.keys(data.category_comparison).length}</p>
          </div>
        </div>

        <div className="h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: '#CBD5E1' }}
                axisLine={{ stroke: '#334155' }}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#CBD5E1' }}
                axisLine={{ stroke: '#334155' }}
                tickFormatter={(val) => `$${val}`}
              />
              <Tooltip
                contentStyle={{
                  background: '#1E293B',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  color: '#FFFFFF',
                }}
                formatter={(value: number) => [`$${value.toLocaleString()}`, 'Amount']}
                labelStyle={{ color: '#CBD5E1' }}
              />
              <Legend
                verticalAlign="bottom"
                height={36}
                formatter={() => (
                  <span style={{ color: '#CBD5E1', fontSize: '12px' }}>Expenses by Category</span>
                )}
              />
              <Bar
                dataKey="amount"
                fill={BAR_COLOR}
                radius={[4, 4, 0, 0]}
                maxBarSize={50}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
