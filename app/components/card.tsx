import type { Child } from 'hono/jsx'

type CardProps = {
  title?: string
  children: Child
  class?: string
  actions?: Child
}

export default function Card({ title, children, class: className, actions }: CardProps) {
  return (
    <div class={`card bg-base-100 shadow-sm ${className ?? ''}`}>
      <div class="card-body">
        {title ? <h2 class="card-title">{title}</h2> : null}
        {children}
        {actions ? <div class="card-actions">{actions}</div> : null}
      </div>
    </div>
  )
}
