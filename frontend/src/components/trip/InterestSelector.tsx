import { useState } from 'react'
import { X, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

const PRESET_INTERESTS = [
  'Adventure', 'Culture', 'Food', 'Nature', 'Shopping',
  'History', 'Nightlife', 'Relaxation', 'Sports', 'Arts',
]

interface InterestSelectorProps {
  selected: string[]
  onChange: (interests: string[]) => void
  error?: string
}

export default function InterestSelector({ selected, onChange, error }: InterestSelectorProps) {
  const [customInterest, setCustomInterest] = useState('')

  const toggleInterest = (interest: string) => {
    if (selected.includes(interest)) {
      onChange(selected.filter((i) => i !== interest))
    } else {
      onChange([...selected, interest])
    }
  }

  const addCustom = () => {
    const trimmed = customInterest.trim()
    if (trimmed && !selected.includes(trimmed) && !PRESET_INTERESTS.includes(trimmed)) {
      onChange([...selected, trimmed])
    }
    setCustomInterest('')
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {PRESET_INTERESTS.map((interest) => {
          const isActive = selected.includes(interest)
          return (
            <button
              key={interest}
              type="button"
              onClick={() => toggleInterest(interest)}
              className={cn(
                'rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 border',
                isActive
                  ? 'bg-primary text-primary-foreground border-primary shadow-sm scale-105'
                  : 'bg-background text-muted-foreground border-input hover:border-primary/50 hover:text-foreground'
              )}
            >
              {interest}
            </button>
          )
        })}
      </div>
      {selected.filter((i) => !PRESET_INTERESTS.includes(i)).length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selected.filter((i) => !PRESET_INTERESTS.includes(i)).map((interest) => (
            <span
              key={interest}
              className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1.5 text-sm"
            >
              {interest}
              <button type="button" onClick={() => toggleInterest(interest)} className="hover:text-destructive">
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <Input
          placeholder="Add custom interest..."
          value={customInterest}
          onChange={(e) => setCustomInterest(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustom() } }}
          className="max-w-xs"
        />
        <Button type="button" variant="outline" size="icon" onClick={addCustom} disabled={!customInterest.trim()}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {selected.length > 0 && (
        <p className="text-xs text-muted-foreground">{selected.length} interest{selected.length !== 1 ? 's' : ''} selected</p>
      )}
    </div>
  )
}
