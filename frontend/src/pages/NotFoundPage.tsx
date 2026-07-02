import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Compass, Home } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="flex flex-col items-center gap-6 text-center">
        <div className="relative">
          <div className="text-8xl font-bold text-primary/20">404</div>
          <Compass className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 text-primary animate-pulse" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight">
            Looks like you're off the map!
          </h1>
          <p className="text-muted-foreground">
            This page doesn't exist or has been moved.
          </p>
        </div>

        <div className="flex gap-3">
          <Button asChild>
            <Link to="/dashboard">
              <Home className="mr-2 h-4 w-4" />
              Go Home
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/trips">My Trips</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
