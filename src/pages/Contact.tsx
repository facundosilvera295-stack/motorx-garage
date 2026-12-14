import { motion } from 'framer-motion'
import SpeedLabel from '../components/SpeedLabel'
import { MessageCircle, Phone, MapPin, Clock, Mail } from 'lucide-react'
import { buildWhatsAppUrl } from '../lib/format'
import AppointmentForm from '../components/AppointmentForm'

interface ContactProps {
  config: Record<string, string>
}

export default function Contact({ config }: ContactProps) {
  const whatsapp = config.whatsapp_number || '+595000000000'

  const info = [
    { icon: Phone, label: 'Teléfono', value: config.phone || 'Configurar teléfono' },
    { icon: MapPin, label: 'Dirección', value: config.address || 'Configurar dirección' },
    { icon: Clock, label: 'Horario', value: config.schedule || 'Configurar horario' },
    { icon: Mail, label: 'Email', value: config.email || 'Configurar email' },
  ]

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3">
            <span className="text-red-500">Contáctanos</span>
          </h1>
          <p className="text-gray-400 max-w-md mx-auto">
            Estamos para ayudarte. Consulta disponibilidad, precios y más por WhatsApp
          </p>
        </motion.div>

        {/* WhatsApp CTA */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-10 p-8 bg-gradient-to-r from-green-600/20 to-green-600/5 rounded-2xl border border-green-500/20 text-center"
        >
          <MessageCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Escríbenos por WhatsApp</h2>
          <p className="text-gray-400 mb-6 max-w-sm mx-auto">
            La forma más rápida de consultar precios, disponibilidad y hacer tu pedido
          </p>
          <a
            href={buildWhatsAppUrl(whatsapp, '¡Hola! Me gustaría consultar sobre repuestos disponibles.')}
            target="_blank"
            rel="noopener noreferrer"
            className="garage-speed-button inline-flex items-center gap-3 px-8 py-4 bg-green-600 hover:bg-green-700 text-white font-bold text-lg rounded-xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-green-600/25"
          >
            <MessageCircle className="w-6 h-6" />
            <SpeedLabel>Abrir WhatsApp</SpeedLabel>
          </a>
        </motion.div>

        <AppointmentForm whatsapp={config.whatsapp_number} />

        {/* Contact Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {info.map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
              className="flex items-start gap-4 p-5 bg-[#1e1e1e] rounded-xl border border-[#2d2d2d]"
            >
              <div className="p-2.5 bg-red-500/10 rounded-lg shrink-0">
                <item.icon className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">{item.label}</p>
                <p className="text-white font-medium">{item.value}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
