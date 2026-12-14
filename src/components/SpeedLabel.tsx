import type { ReactNode } from 'react'
import { Car } from 'lucide-react'

export default function SpeedLabel({ children }: { children: ReactNode }) {
  return (
    <span className="garage-speed-label">
      <span className="garage-speed-text">{children}</span>
      <span className="garage-speed-track" aria-hidden="true">
        <span className="garage-speed-car"><Car /></span>
      </span>
    </span>
  )
}
