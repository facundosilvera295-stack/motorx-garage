import { useState, type FormEvent } from 'react'
import SpeedLabel from './SpeedLabel'
import { CalendarDays, MessageCircle } from 'lucide-react'
import { buildWhatsAppUrl } from '../lib/format'

const inputClass = 'mt-1 min-h-11 w-full min-w-0 rounded-lg border border-[#3b3b3b] bg-[#141414] px-2.5 py-2 text-base text-white focus-visible:outline-2 focus-visible:outline-red-400'
const workshopDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Asuncion', year: 'numeric', month: '2-digit', day: '2-digit',
})

export default function AppointmentForm({ whatsapp }: { whatsapp?: string }) {
  const [error, setError] = useState('')
  const available = Boolean(whatsapp && whatsapp.replace(/\D/g, '') !== '595000000000')

  function requestAppointment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!whatsapp || !available) return
    const form = new FormData(event.currentTarget)
    const value = (name: string) => String(form.get(name) || '').trim()
    const date = value('date')
    if (!value('name') || !value('vehicle') || !value('service') || date < workshopDate.format()) {
      setError('Completá los datos del turno y elegí una fecha a partir de hoy.')
      return
    }

    setError('')
    const message = [
      'Hola, quiero solicitar un turno en MOTORX GARAGE.',
      'Nombre: ' + value('name'),
      'Vehículo: ' + value('vehicle'),
      'Servicio: ' + value('service'),
      'Fecha preferida: ' + date.split('-').reverse().join('/'),
      'Horario preferido: ' + value('time'),
      value('details') && 'Detalles: ' + value('details'),
    ].filter(Boolean).join('\n')
    window.location.assign(buildWhatsAppUrl(whatsapp, message))
  }

  return (
    <section aria-labelledby="appointment-title" className="rounded-2xl border border-[#2d2d2d] bg-[#1e1e1e] p-3.5 sm:p-6">
      <h2 id="appointment-title" tabIndex={-1} className="flex scroll-mt-24 items-center gap-2 text-lg font-bold text-white focus-visible:outline-2 focus-visible:outline-red-400 sm:text-2xl">
        <CalendarDays className="size-5 shrink-0 text-red-400 sm:size-6" aria-hidden="true" />
        Solicitar un turno
      </h2>
      <p className="mt-1.5 mb-3 text-sm text-gray-300 sm:mb-4">Enviá el formulario por WhatsApp. El taller te confirmará el horario.</p>
      <form onSubmit={requestAppointment} className="grid gap-2.5 text-sm min-[360px]:grid-cols-2 sm:gap-3">
        <label className="flex min-w-0 flex-col justify-between text-gray-300">Nombre y apellido
          <input name="name" autoComplete="name" required maxLength={100} className={inputClass} />
        </label>
        <label className="flex min-w-0 flex-col justify-between text-gray-300">Marca y modelo
          <input name="vehicle" required maxLength={100} className={inputClass} />
        </label>
        <label className="col-span-full text-gray-300">Servicio que necesitás
          <input name="service" required maxLength={140} className={inputClass} placeholder="Ej. cambio de aceite o revisión de frenos" />
        </label>
        <label className="min-w-0 text-gray-300">Fecha preferida
          <input name="date" type="date" min={workshopDate.format()} required className={inputClass} />
        </label>
        <label className="min-w-0 text-gray-300">Horario preferido
          <select name="time" className={inputClass}>
            <option>Sin preferencia</option>
            <option>Mañana</option>
            <option>Tarde</option>
          </select>
        </label>
        <label className="col-span-full text-gray-300">Detalles <span className="text-gray-400">(opcional)</span>
          <textarea name="details" rows={2} maxLength={500} className={inputClass} />
        </label>
        {error && <p role="alert" className="col-span-full text-red-400">{error}</p>}
        <button type="submit" disabled={!available} className="garage-speed-button col-span-full inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2 font-semibold text-white hover:bg-green-800 disabled:opacity-55 sm:justify-self-start">
          <MessageCircle className="w-5 h-5" aria-hidden="true" /> <SpeedLabel>Solicitar por WhatsApp</SpeedLabel>
        </button>
      </form>
    </section>
  )
}
