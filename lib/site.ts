export const SITE = {
  name: 'Dynamic Enterprises',
  shortName: 'DYNAMIC',
  // Vercel's domain settings redirect www -> apex (pre-existing, not
  // something this app controls), so the apex is what every visitor and
  // crawler actually lands on. SITE.url drives every canonical/OG/sitemap
  // URL below, so it must match that, not the other way around.
  url: 'https://dynamicenterprises.pk',
  founded: 2017,
  foundedRoman: 'MMXVII',
  city: 'Karachi',
  country: 'Pakistan',
  tagline: 'Business must be dynamic, not static.',
  description:
    'A multi-service studio from Karachi delivering interior, supplies, corporate films and uniforms — dynamic services, well-planned strategies, and the discipline to meet deadlines and budgets every time.',
  email: 'business@dynamicenterprises.pk',
  phone: '+92 339 5200009',
  address: 'Office no. 3, Al-Noor Garden, Sharfabad, Karachi, Sindh, Pakistan',
  social: {
    instagram: 'https://www.instagram.com/dynamicenterprises25',
  },
} as const;

export const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/services', label: 'Services' },
  { href: '/work', label: 'Work' },
  { href: '/about', label: 'About' },
] as const;

export const DISCIPLINES = [
  'Interior',
  'Supplies',
  'Corporate Films',
  'Scrub & Uniforms',
] as const;
