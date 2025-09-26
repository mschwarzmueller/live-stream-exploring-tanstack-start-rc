import { Link, createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'

import { getDb } from '@/lib/db'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'

const getProjects = createServerFn().handler(() => {
  const projects = getDb()
    .prepare<
      {},
      { id: number; title: string; description: string }
    >('SELECT * FROM projects')
    .all({})

  return projects
})

export const Route = createFileRoute('/projects/')({
  component: RouteComponent,
  loader: () => getProjects(),
})

function RouteComponent() {
  const projects = Route.useLoaderData()

  if (projects.length === 0) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold text-muted-foreground mb-4">
          No projects yet
        </h2>
        <p className="text-muted-foreground mb-6">
          Get started by creating your first project
        </p>
        <Button asChild>
          <Link to="/projects/new">Create Project</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <Card key={project.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="line-clamp-2">{project.title}</CardTitle>
              {project.description && (
                <CardDescription className="line-clamp-3">
                  {project.description}
                </CardDescription>
              )}
            </CardHeader>
            <CardContent>
              <Button variant="outline" size="sm" asChild>
                <Link
                  to="/projects/$projectId"
                  params={{ projectId: project.id.toString() }}
                >
                  View Project
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
