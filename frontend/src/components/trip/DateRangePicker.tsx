import { useMemo } from 'react'
import { format, differenceInDays, addDays } from 'date-fns'
import { CalendarDays } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface DateRangePickerProps {
  startDate: string
  endDate: string
  onStartChange: (date: string) => void
  onEndChange: (date: string) => void
  startError?: string
  endError?: string
}

const presets = [
  { label: 'Weekend', days: 3 },
  { label: 'Week', days: 7 },
  { label: 'Two Weeks', days: 14 },
  { label: 'Month', days: 30 },
]

export default function DateRangePicker({
  startDate,
  endDate,
  onStartChange,
  onEndChange,
  startError,
  endError,
}: DateRangePickerProps) {
  const duration = useMemo(() => {
    if (!startDate || !endDate) return null
    const diff = differenceInDays(new Date(endDate), new Date(startDate))
    if (diff < 0) return null
    return diff + 1
  }, [startDate, endDate])

  const applyPreset = (days: number) => {
    const start = startDate || format(new Date(), 'yyyy-MM-dd')
    onStartChange(start)
    onEndChange(format(addDays(new Date(start), days - 1), 'yyyy-MM-dd'))
  }

  const today = format(new Date(), 'yyyy-MM-dd')

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="start-date">Start Date</Label>
          <Input
            id="start-date"
            type="date"
            value={startDate}
            min={today}
            onChange={(e) => onStartChange(e.target.value)}
            className={cn(startError && 'border-destructive')}
          />
          {startError && <p className="text-xs text-destructive">{startError}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="end-date">End Date</Label>
          <Input
            id="end-date"
            type="date"
            value={endDate}
            min={startDate || today}
            onChange={(e) => onEndChange(e.target.value)}
            className={cn(endError && 'border-destructive')}
          />
          {endError && <p className="text-xs text-destructive">{endError}</p>}
        </div>
      </div>

      {duration !== null && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarDays className="h-4 w-4" />
          <span>
            {duration} day{duration !== 1 ? 's' : ''} ({startDate} — {endDate})
          </span>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => (
          <Button
            key={preset.label}
            type="button"
            variant="outline"
            size="sm"
            onClick={() => applyPreset(preset.days)}
            disabled={!startDate}
          >
            {preset.label}
          </Button>
        ))}
      </div>
    </div>
  )
}
