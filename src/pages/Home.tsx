import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, MessageCircle, Wrench, Shield, Clock, Star, Car, Pause, Play } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { buildWhatsAppUrl } from '../lib/format'
import type { Product } from '../types'
import ProductCard from '../components/ProductCard'

interface HomeProps {
  whatsappNumber: string
  config: Record<string, string>
  onAddToCart: (product: Product) => void
}

export default function Home({ whatsappNumber, config, onAddToCart }: HomeProps) {
  const [featured, setFeatured] = useState<Product[]>([])
  const [paused, setPaused] = useState(false)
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
      <section className="garage-hero relative flex items-center overflow-hidden" data-paused={paused}>
        <div className="garage-hero-photo" aria-hidden="true" />
        <div className="garage-hero-shade" aria-hidden="true" />
        <div className="garage-traffic" aria-hidden="true">
          <div className="garage-road" />
          <div className="garage-car"><Car /></div>
          <div className="garage-car"><Car /></div>
          <div className="garage-car"><Car /></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="max-w-2xl"
          >
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-500/10 border border-red-500/20 rounded-full mb-6"
            >
              <Wrench className="w-4 h-4 text-red-500" />
              <span className="text-red-400 text-sm font-medium">Taller Mecánico & Repuestos</span>
            </motion.div>

            <h1 className="garage-title text-5xl sm:text-6xl lg:text-7xl font-black mb-4">
              {garageSuffix ? (
                <>
                  <span className="text-white">{garageSuffix[1]}</span>
                  <span className="garage-title-accent text-red-500">{garageSuffix[2]}</span>
                </>
              ) : <span className="text-white">{title}</span>}
            </h1>

            <p className="text-gray-300 text-lg sm:text-xl mb-8 leading-relaxed max-w-lg">
              {config.hero_description || 'Repuestos automotrices de calidad, servicio técnico profesional y atención personalizada para tu vehículo.'}
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/productos"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-red-500/25"
              >
                Explorar Productos
                <ArrowRight className="w-5 h-5" />
              </Link>
              <a
                href={buildWhatsAppUrl(whatsappNumber, '¡Hola! Me gustaría consultar sobre los repuestos disponibles.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
              >
                <MessageCircle className="w-5 h-5" />
                WhatsApp
              </a>
            </div>
          </motion.div>
        </div>
        <button
          type="button"
          className="garage-motion-button absolute right-4 sm:right-8 bottom-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/65 px-3 py-2 text-sm text-white hover:bg-black"
          onClick={() => setPaused(value => !value)}
        >
          {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          {paused ? 'Reanudar fondo' : 'Pausar fondo'}
        </button>
      </section>

      {/* Features */}
      <section className="py-20 bg-[#0a0a0a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Shield, title: 'Calidad Garantizada', desc: 'Repuestos originales y de las mejores marcas del mercado.' },
              { icon: Clock, title: 'Atención Rápida', desc: 'Respuesta inmediata por WhatsApp y servicio ágil en taller.' },
              { icon: Star, title: 'Experiencia', desc: 'Años de experiencia en el rubro automotriz a tu servicio.' },
            ].map((feat, i) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="flex items-start gap-4 p-6 bg-[#1e1e1e] rounded-xl border border-[#2d2d2d] hover:border-red-500/20 transition-all duration-300"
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
        <section className="py-20 bg-[#0e0e0e]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">
                Productos <span className="text-red-500">Destacados</span>
              </h2>
              <p className="text-gray-400 max-w-md mx-auto">
                Descubre nuestros repuestos más populares y de mayor calidad
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {featured.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  whatsappNumber={whatsappNumber}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>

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
