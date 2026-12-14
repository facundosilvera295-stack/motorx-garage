import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import SpeedLabel from '../components/SpeedLabel'
import { MessageCircle, Phone, MapPin, Clock, Mail } from 'lucide-react'
import { buildWhatsAppUrl } from '../lib/format'
import AppointmentForm from '../components/AppointmentForm'

interface ContactProps {
  config: Record<string, string>
}

export default function Contact({ config }: ContactProps) {
  const { hash } = useLocation()
  const whatsapp = config.whatsapp_number || '+595000000000'

  useEffect(() => {
    if (hash !== '#appointment-title') return
    const heading = document.getElementById('appointment-title')
    heading?.scrollIntoView({ behavior: 'instant' })
    heading?.focus({ preventScroll: true })
  }, [hash])

  const info = [
    { icon: Phone, label: 'Teléfono', value: config.phone || 'Configurar teléfono' },
    { icon: MapPin, label: 'Dirección', value: config.address || 'Configurar dirección' },
    { icon: Clock, label: 'Horario', value: config.schedule || 'Configurar horario' },
    { icon: Mail, label: 'Email', value: config.email || 'Configurar email' },
  ]

  return (
    <div className="min-h-screen pt-20 pb-10 sm:pt-24 sm:pb-16">
      <div className="mx-auto max-w-[30rem] px-5 sm:max-w-3xl sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 text-center sm:mb-8"
        >
          <h1 className="mb-1 text-3xl font-bold text-white sm:mb-2 sm:text-4xl">
            <span className="text-red-500">Contáctanos</span>
          </h1>
        </motion.div>

        {/* WhatsApp CTA */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-4 rounded-2xl border border-green-500/20 bg-gradient-to-r from-green-600/20 to-green-600/5 p-3.5 text-center sm:mb-6 sm:p-5"
        >
          <h2 className="mb-1 text-base font-bold text-white sm:text-xl">Escribinos por WhatsApp</h2>
          <p className="mx-auto mb-3 max-w-sm text-sm text-gray-300">
            Consultá precios, disponibilidad y pedidos.
          </p>
          <a
            href={buildWhatsAppUrl(whatsapp, '¡Hola! Me gustaría consultar sobre repuestos disponibles.')}
            target="_blank"
            rel="noopener noreferrer"
            className="garage-speed-button inline-flex min-h-11 items-center gap-2 rounded-xl bg-green-700 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-green-800 sm:px-6 sm:text-base"
          >
            <MessageCircle className="size-5" aria-hidden="true" />
            <SpeedLabel>Abrir WhatsApp</SpeedLabel>
          </a>
        </motion.div>

        <div className="mb-4 grid grid-cols-2 gap-2 sm:mb-6 sm:gap-3">
          {info.map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 + i * 0.05 }}
              className="min-w-0 rounded-xl border border-[#2d2d2d] bg-[#1e1e1e] p-2.5 sm:p-4"
            >
              <p className="mb-1 flex items-center gap-1.5 text-sm text-gray-300">
                <item.icon className="size-4 shrink-0 text-red-400" aria-hidden="true" />
                {item.label}
              </p>
              <p className="text-sm font-medium leading-snug wrap-anywhere text-white sm:text-base">{item.value}</p>
            </motion.div>
          ))}
        </div>
        <AppointmentForm whatsapp={config.whatsapp_number} />
      </div>
    </div>
  )
}
