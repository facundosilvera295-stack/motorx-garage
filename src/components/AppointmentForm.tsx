import { useState, type FormEvent } from 'react'
import SpeedLabel from './SpeedLabel'
import { CalendarDays, MessageCircle } from 'lucide-react'
import { buildWhatsAppUrl } from '../lib/format'

const inputClass = 'mt-1.5 w-full rounded-lg border border-[#3b3b3b] bg-[#141414] px-3 py-2.5 text-white focus-visible:outline-2 focus-visible:outline-red-400'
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
    <section aria-labelledby="appointment-title" className="mb-10 rounded-2xl border border-[#2d2d2d] bg-[#1e1e1e] p-5 sm:p-8">
      <CalendarDays className="mb-3 h-8 w-8 text-red-500" aria-hidden="true" />
      <h2 id="appointment-title" className="text-2xl font-bold text-white">Solicitar un turno</h2>
      <p className="mt-2 mb-5 text-gray-300">Después de completar el formulario, enviá el mensaje por WhatsApp. El taller te confirmará el horario.</p>
      <form onSubmit={requestAppointment} className="grid gap-4 sm:grid-cols-2">
        <label className="text-gray-300">Nombre y apellido
          <input name="name" autoComplete="name" required maxLength={100} className={inputClass} />
        </label>
        <label className="text-gray-300">Marca y modelo del vehículo
          <input name="vehicle" required maxLength={100} className={inputClass} />
        </label>
        <label className="text-gray-300 sm:col-span-2">Servicio que necesitás
          <input name="service" required maxLength={140} className={inputClass} placeholder="Ej. cambio de aceite o revisión de frenos" />
        </label>
        <label className="min-w-0 text-gray-300">Fecha preferida
          <input name="date" type="date" min={workshopDate.format()} required className={inputClass} />
        </label>
        <label className="text-gray-300">Horario preferido
          <select name="time" className={inputClass}>
            <option>Sin preferencia</option>
            <option>Mañana</option>
            <option>Tarde</option>
          </select>
        </label>
        <label className="text-gray-300 sm:col-span-2">Detalles <span className="text-sm text-gray-400">(opcional)</span>
          <textarea name="details" rows={3} maxLength={500} className={inputClass} />
        </label>
        {error && <p role="alert" className="text-red-400 sm:col-span-2">{error}</p>}
        <button type="submit" disabled={!available} className="garage-speed-button inline-flex items-center justify-center gap-2 justify-self-start px-5 py-3 rounded-lg bg-green-600 hover:bg-green-700 font-semibold text-white disabled:opacity-55 sm:col-span-2">
          <MessageCircle className="w-5 h-5" aria-hidden="true" /> <SpeedLabel>Solicitar por WhatsApp</SpeedLabel>
        </button>
      </form>
    </section>
  )
}
