import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import {
  MapPin, CalendarDays, Wallet, Heart, Backpack, CheckCheck,
  ChevronLeft, ChevronRight, Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { tripsApi } from '@/services/api'
import InterestSelector from './InterestSelector'
import TravelStyleSelector from './TravelStyleSelector'
import DateRangePicker from './DateRangePicker'

interface FormData {
  destination: string
  startDate: string
  endDate: string
  budget: number
  interests: string[]
  travelStyle: string
}

const initialFormData: FormData = {
  destination: '',
  startDate: '',
  endDate: '',
  budget: 2000,
  interests: [],
  travelStyle: '',
}

const steps = [
  { title: 'Destination', icon: MapPin },
  { title: 'Dates', icon: CalendarDays },
  { title: 'Budget', icon: Wallet },
  { title: 'Interests', icon: Heart },
  { title: 'Style', icon: Backpack },
  { title: 'Review', icon: CheckCheck },
]

interface StepValidation {
  isValid: boolean
  errors: Record<string, string>
}

function validateStep(step: number, data: FormData): StepValidation {
  const errors: Record<string, string> = {}
  switch (step) {
    case 0:
      if (!data.destination.trim()) errors.destination = 'Destination is required'
      break
    case 1:
      if (!data.startDate) errors.startDate = 'Start date is required'
      if (!data.endDate) errors.endDate = 'End date is required'
      if (data.startDate && data.endDate && new Date(data.endDate) < new Date(data.startDate)) {
        errors.endDate = 'End date must be after start date'
      }
      break
    case 2:
      if (data.budget <= 0) errors.budget = 'Budget must be greater than 0'
      break
    case 3:
      if (data.interests.length === 0) errors.interests = 'Select at least one interest'
      break
    case 4:
      if (!data.travelStyle) errors.travelStyle = 'Select a travel style'
      break
  }
  return { isValid: Object.keys(errors).length === 0, errors }
}

function validateAll(data: FormData): Record<string, string> {
  const allErrors: Record<string, string> = {}
  for (let i = 0; i < steps.length - 1; i++) {
    const { errors } = validateStep(i, data)
    Object.assign(allErrors, errors)
  }
  return allErrors
}

interface CreateTripFormProps {
  onSuccess?: (tripId: string) => void
}

export default function CreateTripForm({ onSuccess }: CreateTripFormProps) {
  const navigate = useNavigate()
  const [currentStep, setCurrentStep] = useState(0)
  const [formData, setFormData] = useState<FormData>(initialFormData)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const updateField = useCallback(<K extends keyof FormData>(key: K, value: FormData[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => {
      const next = { ...prev }
      delete next[key]
      return next
    })
  }, [])

  const handleNext = () => {
    const { isValid, errors: stepErrors } = validateStep(currentStep, formData)
    setErrors(stepErrors)
    if (isValid && currentStep < steps.length - 1) {
      setCurrentStep((s) => s + 1)
    }
  }

  const handleBack = () => {
    if (currentStep > 0) setCurrentStep((s) => s - 1)
  }

  const handleSubmit = async () => {
    const allErrors = validateAll(formData)
    setErrors(allErrors)
    if (Object.keys(allErrors).length > 0) {
      setCurrentStep(0)
      return
    }
    setIsSubmitting(true)
    try {
      const payload = {
        destination: formData.destination,
        start_date: formData.startDate,
        end_date: formData.endDate,
        budget: formData.budget,
        interests: formData.interests,
        travel_style: formData.travelStyle,
      }
      const res = await tripsApi.createTrip(payload)
      const tripId = res.id
      if (onSuccess) onSuccess(tripId)
      if (tripId) navigate(`/trips/${tripId}`)
    } catch (err: any) {
      const msg = err?.response?.data?.detail || err?.message || 'Failed to create trip. Please try again.'
      setErrors({ submit: msg })
    } finally {
      setIsSubmitting(false)
    }
  }

  const StepIcon = steps[currentStep].icon

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      {/* Steps Indicator */}
      <div className="relative">
        <div className="absolute top-4 left-0 right-0 h-0.5 bg-border" />
        <ol className="relative z-10 flex justify-between">
          {steps.map((step, i) => {
            const StepIndicatorIcon = step.icon
            const isActive = i === currentStep
            const isCompleted = i < currentStep
            return (
              <li key={step.title} className="flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => { if (i < currentStep) setCurrentStep(i) }}
                  disabled={i > currentStep}
                  className={`
                    flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium transition-all duration-300
                    ${isActive ? 'bg-primary text-primary-foreground scale-110 shadow-lg shadow-primary/30' : ''}
                    ${isCompleted ? 'bg-success text-success-foreground cursor-pointer' : ''}
                    ${!isActive && !isCompleted ? 'bg-muted text-muted-foreground' : ''}
                  `}
                >
                  {isCompleted ? <CheckCheck className="h-4 w-4" /> : <StepIndicatorIcon className="h-4 w-4" />}
                </button>
                <span className={`mt-2 text-xs font-medium ${isActive ? 'text-foreground' : 'text-muted-foreground'}`}>
                  {step.title}
                </span>
              </li>
            )
          })}
        </ol>
      </div>

      {/* Step Content */}
      <div className="min-h-[300px]">
        <div className="animate-in fade-in slide-in-from-right-4 duration-300">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-full bg-primary/15 p-2.5">
              <StepIcon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-foreground">{steps[currentStep].title}</h2>
              <p className="text-sm text-muted-foreground">Step {currentStep + 1} of {steps.length}</p>
            </div>
          </div>

          {currentStep === 0 && (
            <div className="space-y-2">
              <Label htmlFor="destination">Where do you want to go?</Label>
              <Input id="destination" placeholder="e.g., Paris, France" value={formData.destination}
                onChange={(e) => updateField('destination', e.target.value)} autoFocus />
              {errors.destination && <p className="text-sm text-red-400">{errors.destination}</p>}
            </div>
          )}

          {currentStep === 1 && (
            <DateRangePicker
              startDate={formData.startDate} endDate={formData.endDate}
              onStartChange={(d) => updateField('startDate', d)}
              onEndChange={(d) => updateField('endDate', d)}
              startError={errors.startDate} endError={errors.endDate}
            />
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label>Total Budget: ${formData.budget.toLocaleString()}</Label>
                <Slider value={[formData.budget]} onValueChange={([v]) => updateField('budget', v)}
                  min={100} max={50000} step={100} className="py-4" />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>$100</span>
                  <span>$50,000</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="budget-input">Or enter exact amount</Label>
                <Input id="budget-input" type="number" min={1}
                  value={formData.budget} onChange={(e) => updateField('budget', Number(e.target.value) || 0)} />
              </div>
              {errors.budget && <p className="text-sm text-red-400">{errors.budget}</p>}
            </div>
          )}

          {currentStep === 3 && (
            <InterestSelector selected={formData.interests}
              onChange={(interests) => updateField('interests', interests)} error={errors.interests} />
          )}

          {currentStep === 4 && (
            <TravelStyleSelector value={formData.travelStyle}
              onChange={(style) => updateField('travelStyle', style)} error={errors.travelStyle} />
          )}

          {currentStep === 5 && (
            <div className="space-y-4 rounded-lg border border-border bg-card p-6">
              <h3 className="font-semibold text-foreground">Review Your Trip</h3>
              <div className="grid gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium text-foreground">Destination:</span>
                  <span className="text-foreground">{formData.destination}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium text-foreground">Dates:</span>
                  <span className="text-foreground">{formData.startDate ? format(new Date(formData.startDate), 'MMM d, yyyy') : '-'} — {formData.endDate ? format(new Date(formData.endDate), 'MMM d, yyyy') : '-'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Wallet className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium text-foreground">Budget:</span>
                  <span className="text-foreground">${formData.budget.toLocaleString()} USD</span>
                </div>
                <div className="flex items-center gap-2">
                  <Heart className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium text-foreground">Interests:</span>
                  <span className="text-foreground">{formData.interests.join(', ')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Backpack className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium text-foreground">Travel Style:</span>
                  <span className="capitalize text-foreground">{formData.travelStyle || '-'}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {errors.submit && <p className="text-sm text-red-400">{errors.submit}</p>}

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={handleBack} disabled={currentStep === 0}>
          <ChevronLeft className="mr-1 h-4 w-4" /> Back
        </Button>
        {currentStep < steps.length - 1 ? (
          <Button onClick={handleNext}>
            Next <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating...</>
            ) : 'Create Trip'}
          </Button>
        )}
      </div>
    </div>
  )
}
