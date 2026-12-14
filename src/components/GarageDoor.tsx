import GarageLogo from './GarageLogo'

export default function GarageDoor({ onOpened }: { onOpened: () => void }) {
  return (
    <div className="garage-door-transition" aria-hidden="true">
      <div className="garage-door-panel" onAnimationEnd={onOpened}>
        <GarageLogo className="size-24 sm:size-32 shrink-0 object-contain" />
        <div className="garage-door-handle" />
      </div>
    </div>
  )
}
