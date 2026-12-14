const productImages = new Map([
  ['amortiguador-delantero-monroe', 'amortiguadores-tipos'],
  ['filtro-aceite-bosch', 'filtros-tipos'],
  ['pastillas-freno-ferodo', 'frenos-disco'],
  ['bateria-varta-50ah', 'bateria-varta'],
  ['aceite-shell-helix-10w40', 'aceite-shell-helix'],
  ['kit-distribucion-gates', 'kit-distribucion-gates'],
  ['funda-volante-premium', 'funda-volante-premium'],
  ['filtro-aire-mann', 'filtros-tipos'],
  ['disco-freno-ventilado', 'frenos-disco'],
  ['amortiguador-trasero-kyb', 'amortiguadores-modelos'],
])

const categoryImages = new Map([
  ['amortiguadores', 'amortiguadores-tipos'],
  ['filtros', 'filtros-tipos'],
  ['frenos', 'frenos-disco'],
  ['baterias', 'bateria-varta'],
  ['aceites', 'aceite-shell-helix'],
  ['repuestos-motor', 'kit-distribucion-gates'],
  ['accesorios', 'funda-volante-premium'],
])

export function productFallbackImage(slug: string) {
  const image = productImages.get(slug)
  return image ? '/images/' + image + '.png' : undefined
}

export function categoryFallbackImage(slug: string) {
  const image = categoryImages.get(slug)
  return image ? '/images/' + image + '.png' : undefined
}
