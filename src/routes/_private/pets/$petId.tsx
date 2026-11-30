import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_private/pets/$petId')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_private/pets/$petId"!</div>
}
