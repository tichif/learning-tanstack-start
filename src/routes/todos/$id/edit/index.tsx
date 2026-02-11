import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { ArrowLeftIcon } from 'lucide-react'
import * as zod from 'zod'
import { eq } from 'drizzle-orm'
import { createServerFn } from '@tanstack/react-start'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardTitle,
  CardContent,
  CardDescription,
  CardHeader,
} from '@/components/ui/card'
import TodoForm from '@/components/todo-form'
import { db } from '@/db'
import { todos } from '@/db/schema'

const loaderFn = createServerFn({ method: 'GET' })
  .inputValidator(zod.object({ id: zod.string() }))
  .handler(async ({ data }) => {
    const todo = await db.query.todos.findFirst({
      where: eq(todos.id, data.id),
    })

    if (!todo) {
      throw notFound()
    }

    return todo
  })

export const Route = createFileRoute('/todos/$id/edit/')({
  component: RouteComponent,
  loader: ({ params }) => loaderFn({ data: { id: params.id } }),
})

function RouteComponent() {
  const todo = Route.useLoaderData()
  return (
    <div className="container space-y-2">
      <Button
        asChild
        variant="ghost"
        size="sm"
        className="text-muted-foreground"
      >
        <Link to="/">
          <ArrowLeftIcon className="h-4 w-4" /> Todo List
        </Link>
      </Button>
      <Card>
        <CardHeader>
          <CardTitle>Edit Todo</CardTitle>
          <CardDescription>
            Update the details of your todo item
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TodoForm todo={{ ...todo, name: todo.title }} />
        </CardContent>
      </Card>
    </div>
  )
}
