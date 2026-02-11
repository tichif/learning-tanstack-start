import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowLeftIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardTitle,
  CardContent,
  CardDescription,
  CardHeader,
} from '@/components/ui/card'
import TodoForm from '@/components/todo-form'

export const Route = createFileRoute('/todos/new/')({
  component: RouteComponent,
})

function RouteComponent() {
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
          <CardTitle>Add new todo</CardTitle>
          <CardDescription>
            Create a new task to add to your todo list.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TodoForm />
        </CardContent>
      </Card>
    </div>
  )
}
