import { cn } from '@/lib/utils'
import { Backpack, Hotel, Crown } from 'lucide-react'

interface TravelStyle {
  id: string
  label: string
  description: string
  icon: typeof Backpack
  priceLevel: number
}

const STYLES: TravelStyle[] = [
  {
    id: 'backpacker',
    label: 'Backpacker',
    description: 'Budget-friendly hostels, local transport, street food',
    icon: Backpack,
    priceLevel: 1,
  },
  {
    id: 'comfort',
    label: 'Comfort',
    description: 'Mid-range hotels, mix of dining, balanced pace',
    icon: Hotel,
    priceLevel: 2,
  },
  {
    id: 'luxury',
    label: 'Luxury',
    description: '5-star stays, fine dining, premium experiences',
    icon: Crown,
    priceLevel: 3,
  },
]

interface TravelStyleSelectorProps {
  value: string
  onChange: (style: string) => void
  error?: string
}

export default function TravelStyleSelector({ value, onChange, error }: TravelStyleSelectorProps) {
  return (
    <div className="space-y-3">
      <div className="grid gap-4 sm:grid-cols-3">
        {STYLES.map((style) => {
          const Icon = style.icon
          const isSelected = value === style.id
          return (
            <button
              key={style.id}
              type="button"
              onClick={() => onChange(style.id)}
              className={cn(
                'relative flex flex-col items-center gap-3 rounded-xl border-2 p-6 text-center transition-all duration-200',
                isSelected
                  ? 'border-primary bg-primary/5 shadow-md scale-[1.02]'
                  : 'border-border bg-card hover:border-primary/50 hover:shadow-sm'
              )}
            >
              <div className={cn(
                'rounded-full p-3 transition-colors',
                isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              )}>
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <p className="font-semibold">{style.label}</p>
                <p className="mt-1 text-xs text-muted-foreground">{style.description}</p>
              </div>
              <div className="flex gap-0.5">
                {Array.from({ length: 3 }).map((_, i) => (
                  <span
                    key={i}
                    className={cn(
                      'text-sm',
                      i < style.priceLevel ? 'text-yellow-500' : 'text-muted-foreground/30'
                    )}
                  >
                    💰
                  </span>
                ))}
              </div>
              {isSelected && (
                <div className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-primary flex items-center justify-center">
                  <svg className="h-3.5 w-3.5 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
            </button>
          )
        })}
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  )
}
