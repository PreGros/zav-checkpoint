import { NewSessionForm } from './new-session-form'

export default function NewSessionPage() {
  return (
    <div>
      <h1 className="mb-6 font-display text-3xl font-semibold text-neutral-10">Nová partie</h1>
      <NewSessionForm />
    </div>
  )
}