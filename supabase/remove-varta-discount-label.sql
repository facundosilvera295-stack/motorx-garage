update motorx_garage.products
set offer_label = null
where slug = 'bateria-varta-50ah'
  and regexp_replace(lower(offer_label), '\s+', '', 'g') = '15%off';
