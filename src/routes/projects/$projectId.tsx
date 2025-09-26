import { useState } from 'react'
import { z } from 'zod'
import {
  Link,
  createFileRoute,
  useNavigate,
  useRouter,
} from '@tanstack/react-router'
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

const getProject = createServerFn()
  .inputValidator((projectId: string) => projectId)
  .handler(({ data }) => {
    const projectId = parseInt(data)
    const project = getDb()
      .prepare<
        number,
        { id: number; title: string; description: string }
      >('SELECT * FROM projects WHERE id = ?')
      .get(projectId)

    if (!project) {
      throw new Error('Project not found')
    }

    return project
  })

const projectSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
})

const updateProject = createServerFn()
  .inputValidator(projectSchema)
  .handler(({ data }) => {
    const { id, title, description } = data
    const projectId = parseInt(id)
    const result = getDb()
      .prepare('UPDATE projects SET title = ?, description = ? WHERE id = ?')
      .run(title, description, projectId)

    if (result.changes === 0) {
      throw new Error('Project not found or no changes made')
    }

    const updatedProject = getDb()
      .prepare<
        number,
        { id: number; title: string; description: string }
      >('SELECT * FROM projects WHERE id = ?')
      .get(projectId)

    return updatedProject
  })

const deleteProject = createServerFn()
  .inputValidator((projectId: string) => projectId)
  .handler(({ data }) => {
    const projectId = parseInt(data)
    const result = getDb()
      .prepare('DELETE FROM projects WHERE id = ?')
      .run(projectId)

    return { success: result.changes > 0 }
  })

export const Route = createFileRoute('/projects/$projectId')({
  component: RouteComponent,
  loader: ({ params }) => getProject({ data: params.projectId }),
})

function RouteComponent() {
  const router = useRouter()
  const project = Route.useLoaderData()
  const navigate = useNavigate()
  const { projectId } = Route.useParams()

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editTitle, setEditTitle] = useState(project.title)
  const [editDescription, setEditDescription] = useState(project.description)
  const [isUpdating, setIsUpdating] = useState(false)

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault()
    setIsUpdating(true)

    try {
      await updateProject({
        data: {
          id: projectId,
          title: editTitle,
          description: editDescription,
        },
      })
      setIsEditDialogOpen(false)
      router.invalidate()
    } catch (error) {
      console.error('Failed to update project:', error)
      alert('Failed to update project. Please try again.')
    } finally {
      setIsUpdating(false)
    }
  }

  async function handleDelete() {
    if (
      confirm(
        'Are you sure you want to delete this project? This action cannot be undone.',
      )
    ) {
      try {
        await deleteProject({ data: projectId })
        navigate({ to: '/projects' })
      } catch (error) {
        console.error('Failed to delete project:', error)
        alert('Failed to delete project. Please try again.')
      }
    }
  }

  return (
    <div className="container mx-auto max-w-4xl p-6">
      <div className="mb-6">
        <Button variant="ghost" asChild className="mb-4">
          <Link to="/projects">← Back to Projects</Link>
        </Button>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <CardTitle className="text-3xl font-bold mb-2">
                {project.title}
              </CardTitle>
              <CardDescription className="text-lg">
                Project ID: {project.id}
              </CardDescription>
            </div>
            <div className="flex gap-3">
              <Dialog
                open={isEditDialogOpen}
                onOpenChange={setIsEditDialogOpen}
              >
                <DialogTrigger asChild>
                  <Button variant="outline">Edit Project</Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Edit Project</DialogTitle>
                    <DialogDescription>
                      Make changes to your project here. Click save when you're
                      done.
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleEdit}>
                    <div className="grid gap-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="edit-title">Title</Label>
                        <Input
                          id="edit-title"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          placeholder="Project title"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-description">Description</Label>
                        <Textarea
                          id="edit-description"
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          placeholder="Project description"
                          rows={4}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsEditDialogOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" disabled={isUpdating}>
                        {isUpdating ? 'Saving...' : 'Save changes'}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
              <Button variant="destructive" onClick={handleDelete}>
                Delete Project
              </Button>
            </div>
          </div>
        </CardHeader>

        {project.description && (
          <CardContent>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Description</h3>
                <div className="prose prose-sm max-w-none dark:prose-invert">
                  <p className="text-muted-foreground whitespace-pre-wrap">
                    {project.description}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Project Actions</CardTitle>
          <CardDescription>
            Manage your project settings and data
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="p-4">
              <h4 className="font-semibold mb-2">Edit Details</h4>
              <p className="text-sm text-muted-foreground mb-3">
                Update the project title and description
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditDialogOpen(true)}
              >
                Edit Project
              </Button>
            </Card>

            <Card className="p-4">
              <h4 className="font-semibold mb-2">Delete Project</h4>
              <p className="text-sm text-muted-foreground mb-3">
                Permanently remove this project and all its data
              </p>
              <Button variant="destructive" size="sm" onClick={handleDelete}>
                Delete Forever
              </Button>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
