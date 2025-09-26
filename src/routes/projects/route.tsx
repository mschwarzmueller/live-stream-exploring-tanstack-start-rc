import { Link, Outlet, createFileRoute } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'

export const Route = createFileRoute('/projects')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-center mb-8">
        <nav className="flex gap-4">
          <Button variant="outline" asChild>
            <Link to="/projects">All Projects</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/projects/new">New Project</Link>
          </Button>
        </nav>
      </div>
      <Outlet />
    </div>
  )
}
