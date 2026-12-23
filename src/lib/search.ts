import { areas } from '../data/areas';
import { company, site } from '../data/site';

// The opening hours here repeat site.hours in the form search engines read.
export function homeSchema(origin: URL) {
  const home = new URL('/', origin).href;
  const name = site.name.value;
  const id = new URL('#organisation', home).href;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': id,
        name,
        legalName: company.name,
        description: 'Shared supported housing for adults in Birmingham.',
        identifier: company.number,
        url: home,
        sameAs: [company.register],
        logo: new URL('/brand/sea-shore-supported-living.png', home).href,
        telephone: site.phone.href.replace('tel:0', '+44'),
        email: site.enquiries.value,
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'Housing enquiries and referrals',
          telephone: site.phone.href.replace('tel:0', '+44'),
          email: site.enquiries.value,
          areaServed: 'GB',
          availableLanguage: 'en-GB',
          hoursAvailable: {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
            opens: '09:00',
            closes: '17:00',
          },
        },
        areaServed: [
          { '@type': 'City', name: 'Birmingham, England' },
          ...areas.map(([area]) => ({ '@type': 'Place', name: `${area}, Birmingham` })),
        ],
      },
      { '@type': 'WebSite', name, url: home, publisher: { '@id': id } },
    ],
  };
}

// Use the same labels and hierarchy as the links displayed above the heading.
export function breadcrumbs(origin: URL, title: string, parent?: { href: string; label: string }) {
  const trail = [{ href: '/', label: 'Home' }, ...(parent ? [parent] : []), { href: '', label: title }];
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(({ href, label }, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: label,
      ...(href && { item: new URL(href, origin).href }),
    })),
  };
}

// Inline JSON must not allow a content field to close its script element.
export function jsonLd(value: unknown) {
  return JSON.stringify(value).replaceAll('<', '\\u003c');
}
