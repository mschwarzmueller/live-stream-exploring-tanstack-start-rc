import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { z } from 'zod'
import { createServerFn } from '@tanstack/react-start'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { getDb } from '@/lib/db'

const projectSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
})

const addProject = createServerFn()
  .inputValidator(projectSchema)
  .handler(({ data }) => {
    const { title, description } = data
    const project = getDb()
      .prepare('INSERT INTO projects (title, description) VALUES (?, ?)')
      .run(title, description)
    return {
      id: project.lastInsertRowid,
      title,
      description,
    }
  })

export const Route = createFileRoute('/projects/new')({
  component: RouteComponent,
})

function RouteComponent() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    addProject({ data: { title, description } })
  }

  return (
    <div className="container mx-auto max-w-2xl p-6">
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-card-foreground">
            Create New Project
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Project Title</Label>
              <Input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter project title"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Project Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter project description"
                rows={4}
              />
            </div>

            <Button type="submit" className="w-full">
              Create Project
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
