const at = 'https://www.moonsleep.co/moonspoon', pictures = 'https://www.moonsleep.co/images/moonspoon-responsive/gallery'
const one = (name, picture, price, link) => ({ '@type': 'Product', name, image: [picture], offers: { price, priceCurrency: 'USD', url: `${at}?${link}` } })
const page = `<script type="application/ld+json">${JSON.stringify({ '@type': 'ProductGroup', name: 'The MoonSpoon® - Original Cuddle Body Pillow', image: [`${pictures}/champagne-new-1-1200w.webp`], hasVariant: [
  one('The MoonSpoon® - Original Cuddle Body Pillow - Sea Glass', `${pictures}/sea-glass-new-1-20261001-1200w.webp`, '199.00', 'color=sea-glass'),
  one('The MoonSpoon® - Original Cuddle Body Pillow - EverMoon Moss', `${pictures}/evermoon-moss-1-960w.webp`, '234.00', 'material=evermoon&color=evermoon-moss'),
] })}</script>`
const any = { name: 'The MoonSpoon® - Original Cuddle Body Pillow', picture: `${pictures}/champagne-new-1-1200w.webp`, price: '' }
export default {
  links: [
    { link: at, name: '', says: any },
    { link: 'https://moonsleep.co/moonspoon?material=evermoon', name: '', says: any },
    { link: `${at}?color=sea-glass&utm_source=x`, name: '', says: { name: 'The MoonSpoon® - Original Cuddle Body Pillow - Sea Glass', picture: `${pictures}/sea-glass-new-1-20261001-1200w.webp`, price: '$199' } },
    { link: `${at}?material=evermoon&color=evermoon-moss`, name: '', says: { name: 'The MoonSpoon® - Original Cuddle Body Pillow - EverMoon Moss', picture: `${pictures}/evermoon-moss-1-960w.webp`, price: '$234' } },
    { link: 'https://www.moonsleep.co/faq', name: '' },
  ],
  answers: { [at]: page },
}
