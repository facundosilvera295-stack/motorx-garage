import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, MessageCircle, Shield, Clock, Star, Car } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { buildWhatsAppUrl } from '../lib/format'
import type { Product } from '../types'
import FeaturedCarousel from '../components/FeaturedCarousel'

interface HomeProps {
  whatsappNumber: string
  config: Record<string, string>
  onAddToCart: (product: Product) => void
}

export default function Home({ whatsappNumber, config, onAddToCart }: HomeProps) {
  const [featured, setFeatured] = useState<Product[]>([])
  const reduceMotion = useReducedMotion()
  const title = config.hero_title?.trim() || 'MOTORX GARAGE'
  const garageSuffix = /^(.+?)\s+(garage)$/i.exec(title)

  useEffect(() => {
    supabase
      .from('products')
      .select('*, category:categories(*)')
      .eq('is_available', true)
      .order('created_at', { ascending: false })
      .limit(8)
      .then(({ data }) => {
        if (data) setFeatured(data as Product[])
      })
  }, [])

  return (
    <div>
      <section className="garage-hero relative flex items-center overflow-hidden">
        <div className="garage-hero-photo" aria-hidden="true" />
        <div className="garage-hero-shade" aria-hidden="true" />
        <div className="garage-traffic" aria-hidden="true">
          <div className="garage-road" />
          <div className="garage-car"><Car /></div>
          <div className="garage-car"><Car /></div>
          <div className="garage-car"><Car /></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-2xl">
            <h1 className="garage-title text-5xl sm:text-7xl lg:text-[clamp(5rem,8vw,8rem)] font-black mb-5">
              {garageSuffix ? (
                <>
                  <span className="text-white">{garageSuffix[1]}</span>
                  <span className="garage-title-accent text-red-500">{garageSuffix[2]}</span>
                </>
              ) : <span className="text-white">{title}</span>}
            </h1>

            <p className="garage-hero-copy text-gray-300 text-lg sm:text-xl mb-8 leading-relaxed max-w-lg">
              {config.hero_description || 'Repuestos automotrices de calidad, servicio técnico profesional y atención personalizada para tu vehículo.'}
            </p>

            <div className="garage-hero-actions grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-2.5 sm:flex sm:gap-4">
              <Link
                to="/productos"
                className="garage-action garage-action-primary inline-flex items-center justify-center gap-2 px-3 py-3.5 text-sm sm:px-8 sm:py-4 sm:text-base bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-red-500/25"
              >
                Explorar Productos
                <ArrowRight className="w-5 h-5" />
              </Link>
              <a
                href={buildWhatsAppUrl(whatsappNumber, '¡Hola! Me gustaría consultar sobre los repuestos disponibles.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-3 py-3.5 text-sm sm:px-8 sm:py-4 sm:text-base bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
              >
                <MessageCircle className="w-5 h-5" />
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="py-8 sm:py-16 bg-[#0a0a0a]" aria-label="Servicios de MOTORX GARAGE">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
            {[
              { icon: Shield, title: 'Calidad Garantizada', desc: 'Repuestos originales y de las mejores marcas del mercado.' },
              { icon: Clock, title: 'Atención Rápida', desc: 'Respuesta inmediata por WhatsApp y servicio ágil en taller.' },
              { icon: Star, title: 'Experiencia', desc: 'Años de experiencia en el rubro automotriz a tu servicio.' },
            ].map((feat, i) => (
              <motion.div
                key={feat.title}
                initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: reduceMotion ? 0 : 0.48, delay: reduceMotion ? 0 : i * 0.09, ease: [0.22, 0.61, 0.36, 1] }}
                className="flex flex-col items-start gap-2.5 p-3.5 sm:gap-4 sm:p-6 bg-[#1e1e1e] rounded-xl border border-[#2d2d2d] hover:border-red-500/20 transition-all duration-300"
              >
                <div className="p-3 bg-red-500/10 rounded-lg shrink-0">
                  <feat.icon className="w-6 h-6 text-red-500" />
                </div>
                <div>
                  <h3 className="text-white font-semibold mb-1">{feat.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{feat.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {featured.length > 0 && (
        <section className="garage-featured py-14 sm:py-20" aria-labelledby="productos-destacados">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: reduceMotion ? 0 : 0.5 }}
              className="mb-5"
            >
              <h2 id="productos-destacados" className="text-3xl sm:text-5xl font-bold tracking-tight text-white mb-3">
                Productos <span className="text-red-400">destacados</span>
              </h2>
              <p className="text-gray-400 max-w-md">
                Descubre nuestros repuestos más populares y de mayor calidad
              </p>
            </motion.div>

            <FeaturedCarousel products={featured} whatsappNumber={whatsappNumber} onAddToCart={onAddToCart} />

            <div className="text-center mt-10">
              <Link
                to="/productos"
                className="inline-flex items-center gap-2 px-6 py-3 border border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white rounded-lg font-medium transition-all duration-300"
              >
                Ver todos los productos
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
