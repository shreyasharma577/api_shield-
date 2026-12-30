
import type { ReactNode } from 'react'

type StatCardProps = {
  title: string
  value: string | number
  icon: ReactNode
  color?: string
}

function StatCard({ title, value, icon, color = '#ff6b00' }: StatCardProps) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <span style={{ color }}>{icon}</span>
      </div>
      <h2>{value}</h2>
    </div>
  )
}

export default StatCard
