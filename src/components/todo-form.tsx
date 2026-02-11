import { useRef, useState, SubmitEvent } from 'react'
import { PlusIcon } from 'lucide-react'
import { createServerFn, useServerFn } from '@tanstack/react-start'
import { redirect } from '@tanstack/react-router'
import { eq } from 'drizzle-orm'
import * as zod from 'zod'

import { Input } from './ui/input'
import { Button } from './ui/button'
import { LoadingSwap } from './ui/loading-swap'
import { db } from '@/db'
import { todos } from '@/db/schema'

const addTodo = createServerFn({ method: 'POST' })
  .inputValidator(zod.object({ name: zod.string().min(1) }))
  .handler(async ({ data }) => {
    await db.insert(todos).values({ title: data.name, isComplete: false })

    throw redirect({ to: '/' })
  })

const updateTodo = createServerFn({ method: 'POST' })
  .inputValidator(
    zod.object({ name: zod.string().min(1), id: zod.string().min(1) }),
  )
  .handler(async ({ data }) => {
    console.log('Updating todo with id:', data.id, 'and name:', data.name)
    await db.update(todos).set(data).where(eq(todos.id, data.id))

    throw redirect({ to: '/' })
  })

interface Todo {
  id: string
  name: string
}

const TodoForm = ({ todo }: { todo?: Todo }) => {
  const nameRef = useRef<HTMLInputElement>(null)
  const [isLoading, setIsLoading] = useState(false)

  // because of the redirect in the server fn, you need to use the server fn hook in order for the redirect to work or error handling
  const addTodoFn = useServerFn(addTodo)
  const updateTodoFn = useServerFn(updateTodo)

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()

    const name = nameRef.current?.value

    if (!name) return

    setIsLoading(true)
    if (!todo) {
      await addTodoFn({ data: { name } })
    } else {
      await updateTodoFn({ data: { name, id: todo.id } })
    }
    setIsLoading(false)
  }

  return (
    <form className="flex gap-2" onSubmit={handleSubmit}>
      <Input
        autoFocus
        ref={nameRef}
        placeholder="Enter a todo"
        className="flex-1"
        aria-label="Name"
        defaultValue={todo?.name}
      />

      <Button type="submit" disabled={isLoading}>
        <LoadingSwap isLoading={isLoading} className="flex items-center gap-2">
          {!todo ? (
            <>
              {' '}
              <PlusIcon /> Add
            </>
          ) : (
            'Update'
          )}
        </LoadingSwap>
      </Button>
    </form>
  )
}

export default TodoForm
