import { useState, type ReactNode } from 'react'
import { ImageOff } from 'lucide-react'

interface CatalogImageProps {
  src?: string | null
  fallbackSrc?: string
  alt: string
  className: string
  fallback?: ReactNode
}

export default function CatalogImage(props: CatalogImageProps) {
  return <ImageWithFallback key={JSON.stringify([props.src, props.fallbackSrc])} {...props} />
}

function ImageWithFallback({ src, fallbackSrc, alt, className, fallback }: CatalogImageProps) {
  const [failedSource, setFailedSource] = useState<string>()
  const [fallbackFailed, setFallbackFailed] = useState(false)
  const source = src && src !== fallbackSrc && src !== failedSource ? src : fallbackFailed ? undefined : fallbackSrc

  if (!source) {
    return fallback ?? (
      <div className="flex h-full w-full items-center justify-center text-gray-500" aria-hidden="true">
        <ImageOff className="h-1/3 w-1/3 max-h-12 max-w-12" />
      </div>
    )
  }

  return (
    <img
      src={source}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      onError={() => source === fallbackSrc ? setFallbackFailed(true) : setFailedSource(source)}
    />
  )
}
