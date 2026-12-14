import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Product } from '../types'
import ProductCard from './ProductCard'

interface FeaturedCarouselProps {
  products: Product[]
  whatsappNumber: string
  onAddToCart: (product: Product) => void
}

export default function FeaturedCarousel({ products, whatsappNumber, onAddToCart }: FeaturedCarouselProps) {
  const track = useRef<HTMLUListElement>(null)
  const [edges, setEdges] = useState({ start: true, end: true })

  useEffect(() => {
    const list = track.current
    if (!list) return

    function updateEdges() {
      if (!list) return
      const start = list.scrollLeft < 2
      const end = list.scrollWidth - list.clientWidth - list.scrollLeft < 2
      setEdges(previous => previous.start === start && previous.end === end ? previous : { start, end })
    }

    updateEdges()
    const observer = new ResizeObserver(updateEdges)
    observer.observe(list)
    list.addEventListener('scroll', updateEdges, { passive: true })
    return () => {
      observer.disconnect()
      list.removeEventListener('scroll', updateEdges)
    }
  }, [products.length])

  function move(direction: -1 | 1) {
    const list = track.current
    const first = list?.children[0]
    const second = list?.children[1]
    if (!list || !first || !second) return
    const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left
    list.scrollBy({ left: direction * step })
  }

  return (
    <>
      <div className="mb-4 flex justify-end gap-2">
        <button type="button" className="garage-carousel-control" aria-label="Productos anteriores"
          aria-controls="productos-destacados-carrusel" disabled={edges.start} onClick={() => move(-1)}>
          <ChevronLeft className="size-5" aria-hidden="true" />
        </button>
        <button type="button" className="garage-carousel-control" aria-label="Productos siguientes"
          aria-controls="productos-destacados-carrusel" disabled={edges.end} onClick={() => move(1)}>
          <ChevronRight className="size-5" aria-hidden="true" />
        </button>
      </div>
      <ul id="productos-destacados-carrusel" ref={track} className="garage-carousel" aria-label="Productos destacados">
        {products.map(product => (
          <li key={product.id}>
            <ProductCard product={product} whatsappNumber={whatsappNumber} onAddToCart={onAddToCart} reveal={false} />
          </li>
        ))}
      </ul>
    </>
  )
}
