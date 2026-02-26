import type { Child } from 'hono/jsx'

type AlertVariant = 'info' | 'success' | 'warning' | 'error'

type AlertProps = {
  variant: AlertVariant
  children: Child
  class?: string
}

export default function Alert({ variant, children, class: className }: AlertProps) {
  return (
    <div role="alert" class={`alert alert-${variant} ${className ?? ''}`}>
      <span>{children}</span>
    </div>
  )
}
