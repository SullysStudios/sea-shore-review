import { areaNames } from './areas';
// Verified contacts include their link destinations.
export type Fact = { value: string; placeholder: boolean; handbook?: string; href?: string };

export const company = {
  name: 'SEA SHORE LTD',
  number: '10290052',
  register: 'https://find-and-update.company-information.service.gov.uk/company/10290052',
};

export const site = {
  name: { value: 'Sea Shore Housing', placeholder: false }, // D-01: owner's choice 8 Dec 2026, spaced as in the logo and policies from 9 Dec 2026
  phone: { value: '0121 798 3198', href: 'tel:01217983198', placeholder: false },
  hours: { value: 'Monday to Friday, 9am to 5pm', placeholder: false }, // keep hoursAvailable in src/lib/search.ts in step
  enquiries: { value: 'info@seashorehousing.co.uk', href: 'mailto:info@seashorehousing.co.uk', placeholder: false }, // business and general enquiries
  tenants: { value: 'tenants@seashorehousing.co.uk', href: 'mailto:tenants@seashorehousing.co.uk', placeholder: false }, // current tenants only
  urgent: { value: '07309 246744', href: 'tel:07309246744', placeholder: false },
  // For people who cannot phone. The same phone as urgent repairs, by text or WhatsApp.
  text: { value: '07309 246744', href: 'sms:07309246744', placeholder: false },
  whatsapp: { value: 'Message us on WhatsApp', href: 'https://wa.me/447309246744', placeholder: false },
  area: { value: 'Birmingham: ' + areaNames, placeholder: false }, // confirmed by owner 9 Dec 2026
  serviceCharge: { value: 'weekly', placeholder: false }, // paid by every resident for electricity, gas, water and wifi. The amount is given on enquiry, not shown (decided 23 Dec 2026)
  legalEntity: { value: `${company.name} · Company number ${company.number}`, placeholder: false, href: company.register }, // D-05
} satisfies Record<string, Fact>;

// Replace null with a verified weekly update. See README.
export const vacancies: { checked: string; update: string } | null = null;

export const nav = [
  { href: '/find-housing/', label: 'Find housing' },
  { href: '/refer-someone/', label: 'Refer someone' },
  { href: '/residents/', label: 'I live here' },
  { href: '/accommodation/', label: 'Our homes' },
  { href: '/areas/', label: 'Areas' },
  { href: '/contact/', label: 'Contact' },
];

export const footerSections = [
  {
    title: 'Housing',
    links: [
      { href: '/find-housing/', label: 'Find housing' },
      { href: '/accommodation/', label: 'Our homes' },
      { href: '/areas/', label: 'Find your area' },
      { href: '/refer-someone/', label: 'Refer someone' },
      { href: '/faqs/', label: 'FAQs' },
      { href: '/about/', label: 'About us' },
    ],
  },
  {
    title: 'For residents',
    links: [
      { href: '/residents/#urgent', label: 'Urgent help' },
      { href: '/residents/#repairs', label: 'Report a repair' },
      { href: '/support/', label: 'Support at home' },
      { href: '/residents/#safeguarding', label: 'Safeguarding' },
      { href: '/residents/#complaints', label: 'Make a complaint' },
      { href: '/help/', label: 'Help and useful numbers' },
    ],
  },
];

export const footerLegalLinks = [
  { href: '/policies/', label: 'Policies' },
  { href: '/privacy/', label: 'Privacy notice' },
  { href: '/accessibility/', label: 'Accessibility' },
  { href: '/cookies/', label: 'Cookies' },
  { href: '/photo-credits/', label: 'Photo credits' },
];
