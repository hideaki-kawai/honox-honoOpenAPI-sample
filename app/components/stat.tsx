type StatProps = {
  title: string
  value: string
  desc?: string
  valueClass?: string
}

export default function Stat({ title, value, desc, valueClass }: StatProps) {
  return (
    <div class="stat">
      <div class="stat-title">{title}</div>
      <div class={`stat-value ${valueClass ?? ''}`}>{value}</div>
      {desc ? <div class="stat-desc">{desc}</div> : null}
    </div>
  )
}
