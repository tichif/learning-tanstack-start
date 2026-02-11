import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { createServerFn, useServerFn } from '@tanstack/react-start'
import { EditIcon, ListTodoIcon, PlusIcon, Trash2Icon } from 'lucide-react'
import * as zod from 'zod'
import { eq } from 'drizzle-orm'

import { ActionButton } from '@/components/ui/action-button'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { db } from '@/db'
import { cn } from '@/lib/utils'
import { todos } from '@/db/schema'

const serverFn = createServerFn({ method: 'GET' }).handler(async () => {
  return db.query.todos.findMany()
})

export const Route = createFileRoute('/')({
  component: App,
  loader: () => {
    return serverFn()
  },
})

function App() {
  const data = Route.useLoaderData()

  const completedCount = data.filter((todo) => todo.isComplete).length
  const totalCount = data.length

  return (
    <div className="container min-h-screen space-y-8">
      <div className="flex justify-between items-center gap-4">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold">Todo List</h1>
          {totalCount > 0 && (
            <Badge variant="outline">
              {completedCount} of {totalCount} completed
            </Badge>
          )}
        </div>
        <div>
          <Button size="sm" asChild>
            <Link to="/todos/new">
              <PlusIcon className="mr-2 h-4 w-4" />
              Add Todo
            </Link>
          </Button>
        </div>
      </div>

      <TodoListTable todos={data} />
    </div>
  )
}

function formatDate(date: Date) {
  const formatter = new Intl.DateTimeFormat(undefined, {
    dateStyle: 'short',
  })

  return formatter.format(date)
}

const deleteServerFn = createServerFn({ method: 'POST' })
  .inputValidator(zod.object({ id: zod.string().min(1) }))
  .handler(({ data }) => {
    db.delete(todos).where(eq(todos.id, data.id))

    return { error: false }
  })

const toggleServerFn = createServerFn({ method: 'POST' })
  .inputValidator(
    zod.object({ id: zod.string().min(1), isComplete: zod.boolean() }),
  )
  .handler(({ data }) => {
    console.log('toggling', data)
    db.update(todos)
      .set({ isComplete: data.isComplete })
      .where(eq(todos.id, data.id))
  })

type Todo = {
  id: string
  title: string
  isComplete: boolean
  createdAt: Date
  updatedAt: Date
}

function TodoListTable({ todos }: { todos: Todo[] }) {
  const deleteFn = useServerFn(deleteServerFn)
  const toggleFn = useServerFn(toggleServerFn)
  const router = useRouter()

  if (todos.length === 0) {
    return (
      <Empty className="border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <ListTodoIcon />
          </EmptyMedia>
          <EmptyTitle>No todos yet</EmptyTitle>
          <EmptyDescription>Try adding a new todo.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild>
            <Link to="/todos/new">
              <PlusIcon className="mr-2 h-4 w-4" />
              Add Todo
            </Link>
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead></TableHead>
          <TableHead>Task</TableHead>
          <TableHead>Created on</TableHead>
          <TableHead className="w-0"></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {todos.map((todo) => (
          <TableRow
            key={todo.id}
            onClick={async (e) => {
              const target = e.target as HTMLElement

              if (target.closest('[data-actions]')) return

              await toggleFn({
                data: { id: todo.id, isComplete: !todo.isComplete },
              })
              router.invalidate()
            }}
          >
            <TableCell>
              <Checkbox checked={todo.isComplete} />
            </TableCell>
            <TableCell
              className={cn(
                'font-medium',
                todo.isComplete && 'text-muted-foreground line-through',
              )}
            >
              {todo.title}
            </TableCell>
            <TableCell className="text-sm text-muted-foreground">
              {formatDate(todo.createdAt)}
            </TableCell>
            <TableCell data-actions>
              <div className="flex items-center justify-end gap-1">
                <Button asChild variant="ghost" size="icon-sm">
                  <Link to="/todos/$id/edit" params={{ id: todo.id }}>
                    <EditIcon />
                  </Link>
                </Button>
                <ActionButton
                  action={async () => {
                    const res = deleteFn({ data: { id: todo.id } })
                    router.invalidate()
                    return res
                  }}
                  variant="destructive"
                  size="icon-sm"
                  requireAreYouSure
                >
                  <Trash2Icon />
                </ActionButton>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
