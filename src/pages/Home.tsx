import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, MessageCircle, Shield, Clock, Star, Car } from 'lucide-react'
import { buildWhatsAppUrl } from '../lib/format'
import type { Product } from '../types'
import SpeedLabel from '../components/SpeedLabel'
import ProductCard from '../components/ProductCard'
import { activeOffersQuery } from '../lib/activeOffers'

interface HomeProps {
  whatsappNumber: string
  config: Record<string, string>
  onAddToCart: (product: Product) => void
  onOpenGarage: () => void
}

export default function Home({ whatsappNumber, config, onAddToCart, onOpenGarage }: HomeProps) {
  const [homeOffers, setHomeOffers] = useState<Product[] | null>(null)
  const reduceMotion = useReducedMotion()
  const title = config.hero_title?.trim() || 'MOTORX GARAGE'
  const garageSuffix = /^(.+?)\s+(garage)$/i.exec(title)

  useEffect(() => {
    const controller = new AbortController()
    void activeOffersQuery().abortSignal(controller.signal).then(({ data }) => {
      if (!controller.signal.aborted) setHomeOffers((data || []) as Product[])
    })

    return () => controller.abort()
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
          <div className="garage-moto" />
          <div className="garage-moto garage-moto-later" />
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
                className="garage-speed-button garage-action garage-action-primary inline-flex items-center justify-center gap-2 px-3 py-3.5 text-sm sm:px-8 sm:py-4 sm:text-base bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-red-500/25"
              >
                <SpeedLabel>Explorar Productos</SpeedLabel>
                <ArrowRight className="w-5 h-5" />
              </Link>
              <a
                href={buildWhatsAppUrl(whatsappNumber, '¡Hola! Me gustaría consultar sobre los repuestos disponibles.')}
                target="_blank"
                rel="noopener noreferrer"
                className="garage-speed-button inline-flex items-center justify-center gap-2 px-3 py-3.5 text-sm sm:px-8 sm:py-4 sm:text-base bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
              >
                <MessageCircle className="w-5 h-5" />
                <SpeedLabel>WhatsApp</SpeedLabel>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="garage-home-offers py-10 sm:py-14" aria-labelledby="ofertas-inicio">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <h2 id="ofertas-inicio" className="mb-5 text-3xl font-bold tracking-tight text-white sm:mb-7 sm:text-5xl">
            Ofertas <span className="text-red-400">especiales</span>
          </h2>
          {homeOffers === null ? (
            <div className="catalog-grid" aria-hidden="true">
              {Array.from({ length: 4 }, (_, index) => <div key={index} className="catalog-product-media rounded-xl opacity-50" />)}
            </div>
          ) : homeOffers.length > 0 ? (
            <div className="catalog-grid">
              {homeOffers.map(product => (
                <ProductCard key={product.id} product={product} whatsappNumber={whatsappNumber} onAddToCart={onAddToCart} />
              ))}
            </div>
          ) : (
            <p className="text-gray-300">No hay ofertas disponibles en este momento.</p>
          )}
          <div className="mt-7 text-center sm:mt-9">
            <Link
              to="/productos"
              className="garage-speed-button garage-action garage-action-primary inline-flex min-h-12 items-center gap-2 rounded-full bg-red-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-300"
              onClick={event => {
                if (!event.defaultPrevented && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
                  onOpenGarage()
                }
              }}
            >
              <SpeedLabel>Ver todos los productos</SpeedLabel>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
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

    </div>
  )
}
