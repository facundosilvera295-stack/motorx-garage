import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import SpeedLabel from './SpeedLabel'
import { Check, ChevronDown } from 'lucide-react'

interface CatalogPickerProps {
  label: string
  value: string
  options: Array<{ value: string; label: string }>
  onChange: (value: string) => void
  alignEnd?: boolean
}

export default function CatalogPicker({ label, value, options, onChange, alignEnd = false }: CatalogPickerProps) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const container = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const selectedLabel = options.find(option => option.value === value)?.label || options[0]?.label || label

  useEffect(() => {
    if (!open) return
    const selected = panel.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
    const first = panel.current?.querySelector<HTMLButtonElement>('button')
    const initial = selected ?? first
    initial?.focus()

    function dismissOnOutsidePress(event: PointerEvent) {
      if (event.target instanceof Node && !container.current?.contains(event.target)) {
        setOpen(false)
      }
    }

    document.addEventListener('pointerdown', dismissOnOutsidePress)
    return () => document.removeEventListener('pointerdown', dismissOnOutsidePress)
  }, [open])

  function closeAndFocus() {
    setOpen(false)
    trigger.current?.focus()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape' && open) {
      event.preventDefault()
      closeAndFocus()
      return
    }

    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    if (!open) {
      setOpen(true)
      return
    }

    const buttons = Array.from(panel.current?.querySelectorAll('button') ?? [])
    const index = buttons.findIndex(button => button === document.activeElement)
    const next = event.key === 'Home' ? 0
      : event.key === 'End' ? buttons.length - 1
      : Math.max(0, Math.min(buttons.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1)))
    buttons[next]?.focus()
  }

  return (
    <div ref={container} className="catalog-picker" data-align={alignEnd ? 'end' : 'start'}
      onKeyDown={handleKeyDown}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
    >
      <button ref={trigger} type="button" className="catalog-picker-trigger garage-speed-button" aria-expanded={open}
        aria-label={`${label}: ${selectedLabel}`} aria-controls={open ? id : undefined}
        onClick={() => setOpen(current => !current)}
      >
        <SpeedLabel>{selectedLabel}</SpeedLabel>
        <ChevronDown className="size-4 shrink-0" aria-hidden="true" />
      </button>
      {open && (
        <div ref={panel} id={id} role="group" aria-label={label} className="catalog-picker-panel">
          {options.map(option => (
            <button key={option.value} type="button" className="catalog-picker-option" aria-pressed={option.value === value}
              onClick={() => {
                onChange(option.value)
                closeAndFocus()
              }}
            >
              <span>{option.label}</span>
              {option.value === value && <Check className="size-4 shrink-0" aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
