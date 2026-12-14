import { useEffect, useRef, useState, type FormEvent } from 'react'
import SpeedLabel from '../components/SpeedLabel'
import { Link } from 'react-router-dom'
import { CheckCircle, ShoppingBag } from 'lucide-react'
import { formatPrice } from '../lib/format'
import { supabase } from '../lib/supabase'
import type { CartItem } from '../types'

const inputClass = 'mt-1.5 w-full rounded-lg border border-[#3b3b3b] bg-[#141414] px-3 py-2.5 text-white focus-visible:outline-2 focus-visible:outline-red-400'

interface CheckoutProps {
  items: CartItem[]
  total: number
  onOrderPlaced: (ordered: CartItem[]) => void
}

export default function Checkout({ items, total, onOrderPlaced }: CheckoutProps) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [receipt, setReceipt] = useState('')
  const request = useRef<{ key: string; id: string } | null>(null)
  const submittingRef = useRef(false)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [receipt])

  async function placeOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submittingRef.current || !items.length) return

    const form = new FormData(event.currentTarget)
    const value = (name: string) => String(form.get(name) || '').trim()
    const name = value('name')
    const phone = value('phone')
    if (!name || phone.replace(/\D/g, '').length < 6) {
      setError('Ingresá tu nombre y un teléfono de contacto válido.')
      return
    }

    const payload = {
      customer_name: name,
      customer_phone: phone,
      customer_email: value('email') || null,
      notes: value('notes') || null,
      items: items.map(({ product, quantity }) => ({ product: { id: product.id }, quantity })),
    }
    const key = JSON.stringify(payload)
    if (request.current?.key !== key) request.current = { key, id: crypto.randomUUID() }
    const { id } = request.current

    submittingRef.current = true
    setSubmitting(true)
    setError('')
    try {
      const { error: saveError } = await supabase.from('orders').insert({ id, ...payload })
      if (saveError && saveError.code !== '23505') {
        setError(saveError.code === 'P0001'
          ? 'Revisá las cantidades y la disponibilidad en el catálogo antes de volver a enviar.'
          : saveError.code === '23514'
            ? 'Revisá tu nombre, teléfono y datos de contacto.'
            : 'No pudimos registrar el pedido. Podés volver a intentarlo.')
        return
      }
      setReceipt(id)
      onOrderPlaced(items)
    } catch {
      setError('No pudimos confirmar el envío. Volvé a intentar con los mismos datos.')
    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen max-w-5xl mx-auto px-4 sm:px-6 pt-24 pb-16">
      <h1 className="text-3xl sm:text-4xl font-bold text-white mb-6">Finalizar compra</h1>
      {receipt ? (
        <section role="status" className="p-6 rounded-xl border border-green-500/30 bg-green-950/20">
          <CheckCircle className="w-7 h-7 text-green-400 mb-3" aria-hidden="true" />
          <h2 className="text-xl font-semibold text-white">Pedido registrado</h2>
          <p className="mt-2 text-gray-300">El taller te contactará para confirmar la compra y coordinar el pago.</p>
          <p className="mt-2 text-sm text-gray-400 break-all">Número de pedido {receipt}</p>
          <Link to="/productos" className="inline-block mt-5 text-red-400 hover:text-red-300">Volver al catálogo</Link>
        </section>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-[#2d2d2d] p-6">
          <p className="text-gray-300">Tu carrito está vacío.</p>
          <Link to="/productos" className="inline-block mt-4 text-red-400 hover:text-red-300">Ver productos</Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_20rem] items-start">
          <form onSubmit={placeOrder} className="rounded-xl border border-[#2d2d2d] bg-[#1e1e1e] p-5 sm:p-6">
            <fieldset disabled={submitting} className="space-y-4">
              <legend className="text-lg font-semibold text-white mb-4">Datos de contacto</legend>
              <label className="block text-gray-300">Nombre y apellido
                <input name="name" autoComplete="name" required maxLength={100} className={inputClass} />
              </label>
              <label className="block text-gray-300">Teléfono o WhatsApp
                <input name="phone" type="tel" autoComplete="tel" required maxLength={25} className={inputClass} />
              </label>
              <label className="block text-gray-300">Correo electrónico <span className="text-sm text-gray-400">(opcional)</span>
                <input name="email" type="email" autoComplete="email" maxLength={254} className={inputClass} />
              </label>
              <label className="block text-gray-300">Observaciones <span className="text-sm text-gray-400">(opcional)</span>
                <textarea name="notes" rows={3} maxLength={1000} className={inputClass} />
              </label>
              {error && <p role="alert" className="text-red-400">{error}</p>}
              <p className="text-sm text-gray-400">El taller confirma la disponibilidad, el importe final y la forma de pago.</p>
              <button type="submit" className="garage-speed-button w-full rounded-lg bg-red-600 hover:bg-red-700 px-4 py-3 font-semibold text-white disabled:opacity-60">
                <SpeedLabel>{submitting ? 'Registrando pedido…' : 'Enviar pedido'}</SpeedLabel>
              </button>
            </fieldset>
          </form>
          <section className="rounded-xl border border-[#2d2d2d] bg-[#1e1e1e] p-5">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <ShoppingBag className="w-5 h-5 text-red-400" aria-hidden="true" /> Resumen del pedido
            </h2>
            <ul className="mt-4 divide-y divide-[#333]">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="flex items-start justify-between gap-4 py-3 text-sm">
                  <span className="text-gray-300">{product.name} × {quantity}</span>
                  <span className="shrink-0 text-white">{formatPrice(product.price * quantity)}</span>
                </li>
              ))}
            </ul>
            <p className="flex justify-between gap-3 pt-4 border-t border-[#333] text-white font-bold">
              <span>Total estimado</span><span>{formatPrice(total)}</span>
            </p>
          </section>
        </div>
      )}
    </main>
  )
}
