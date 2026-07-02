import CreateTripForm from '@/components/trip/CreateTripForm'
import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export default function CreateTripPage() {
  const navigate = useNavigate()

  const goBack = () => {
    if (window.history.length > 1) navigate(-1)
    else navigate('/trips')
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={goBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Create New Trip</h1>
          <p className="text-muted-foreground">
            Plan your perfect adventure step by step
          </p>
        </div>
      </div>
      <CreateTripForm />
    </div>
  )
}
