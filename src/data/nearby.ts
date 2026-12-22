// What is near each area we have homes in. Checked 22 December 2026.
// Every distance is a straight line from one central point in the area, never
// from a home. Method, sources and how to refresh: docs/area-data.md.
export const checkedOn = { iso: '2026-12-22', label: '22 December 2026' };

export type Place = { name: string; miles: number; detail?: string; href?: string };
export type AreaGuide = {
  slug: string;
  name: string;
  rail: Place[];
  /** Bus stops within a quarter of a mile of the area’s central point. */
  busStops: number;
  jobcentre: Place;
  gp: Place;
  pharmacy: Place;
  library: Place;
  park: Place;
};

export const areaGuides: AreaGuide[] = [
  {
    slug: 'acocks-green', name: 'Acocks Green',
    rail: [{ name: 'Spring Road', miles: 0.4 }, { name: 'Acocks Green', miles: 0.4 }],
    busStops: 18,
    jobcentre: { name: 'Sparkhill Jobcentre Plus', detail: 'Heynesfield House, 10 Stoney Lane, B12 8AF', miles: 2.1 },
    gp: { name: 'Acocks Green Medical Centre', detail: 'B27 6QJ', miles: 0.3 },
    pharmacy: { name: 'Village Green Pharmacy', detail: 'B27 6QT', miles: 0.1 },
    library: { name: 'South Yardley Library', detail: 'B25 8LT', miles: 1.1, href: 'https://www.birmingham.gov.uk/directory_record/5149/south_yardley_library' },
    park: { name: 'Curtis Gardens', miles: 0.4 },
  },
  {
    slug: 'billesley', name: 'Billesley',
    rail: [{ name: 'Yardley Wood', miles: 0.3 }, { name: 'Hall Green', miles: 1.2 }],
    busStops: 7,
    jobcentre: { name: 'Kings Heath Jobcentre Plus', detail: 'Institute Road, B14 7EG', miles: 1.4 },
    gp: { name: 'Yardley Wood Health Centre', detail: 'B14 4DU', miles: 0.3 },
    pharmacy: { name: 'Highfield Road Pharmacy', detail: 'B28 0BX', miles: 0.3 },
    library: { name: 'Yardley Wood Library', detail: 'B14 4DU', miles: 0.3, href: 'https://www.birmingham.gov.uk/directory_record/5158/yardley_wood_library' },
    park: { name: 'The Shire Country Park', miles: 0.1 },
  },
  {
    slug: 'hall-green', name: 'Hall Green',
    rail: [{ name: 'Hall Green', miles: 0.6 }, { name: 'Yardley Wood', miles: 1.0 }],
    busStops: 14,
    jobcentre: { name: 'Sparkhill Jobcentre Plus', detail: 'Heynesfield House, 10 Stoney Lane, B12 8AF', miles: 2.4 },
    gp: { name: 'Swanswell Medical Centre', detail: 'B27 7AL', miles: 0.8 },
    pharmacy: { name: 'School Road Pharmacy', detail: 'B28 8PA', miles: 0.2 },
    library: { name: 'Hall Green Library', detail: 'B28 9AD', miles: 0.5, href: 'https://www.birmingham.gov.uk/directory_record/5134/hall_green_library' },
    park: { name: 'Fox Hollies Park', miles: 0.5 },
  },
  {
    slug: 'harborne', name: 'Harborne',
    rail: [{ name: 'University', miles: 1.1 }, { name: 'Selly Oak', miles: 1.5 }],
    busStops: 15,
    jobcentre: { name: 'Selly Oak Jobcentre', detail: '125 Harborne Lane, B29 6SP', miles: 1.4 },
    gp: { name: 'Lordswood House Group Medical Practice', detail: 'B17 9DB', miles: 0.2 },
    pharmacy: { name: 'Knights Lordswood Pharmacy', detail: 'B17 9DB', miles: 0.2 },
    library: { name: 'Harborne Library', detail: 'B17 9QG', miles: 0.5, href: 'https://www.birmingham.gov.uk/directory_record/5136/harborne_library' },
    park: { name: 'Queen’s Park', miles: 0.3 },
  },
  {
    slug: 'hodge-hill', name: 'Hodge Hill',
    rail: [{ name: 'Stechford', miles: 0.9 }, { name: 'Lea Hall', miles: 1.5 }],
    busStops: 9,
    jobcentre: { name: 'Chelmsley Wood Jobcentre', detail: '1 Chelmsley Circle, B37 5TH', miles: 3.1 },
    gp: { name: 'Bucklands End Lane Surgery', detail: 'B34 6BP', miles: 0.3 },
    pharmacy: { name: 'Care Point Pharmacy', detail: 'B36 8AP', miles: 0.3 },
    library: { name: 'Ward End Library', detail: 'B8 2HF', miles: 1.2, href: 'https://www.birmingham.gov.uk/directory_record/5156/ward_end_library' },
    park: { name: 'Hodge Hill Common', miles: 0.1 },
  },
  {
    slug: 'northfield', name: 'Northfield',
    rail: [{ name: 'Northfield', miles: 0.4 }, { name: 'Longbridge', miles: 1.2 }],
    busStops: 14,
    jobcentre: { name: 'Birmingham South West Jobcentre Plus', detail: '1300 Bristol Road South, B31 2TQ', miles: 0.9 },
    gp: { name: 'St Heliers Medical Practice', detail: 'B31 1QT', miles: 0.1 },
    pharmacy: { name: 'Clock Pharmacy', detail: 'B31 2PA', miles: 0.1 },
    library: { name: 'Northfield Library', detail: 'B31 2LB', miles: 0.3, href: 'https://www.birmingham.gov.uk/northfieldlibrary' },
    park: { name: 'Victoria Common', miles: 0.3 },
  },
  {
    slug: 'tyseley', name: 'Tyseley',
    rail: [{ name: 'Tyseley', miles: 0.2 }, { name: 'Spring Road', miles: 0.7 }],
    busStops: 16,
    jobcentre: { name: 'Sparkhill Jobcentre Plus', detail: 'Heynesfield House, 10 Stoney Lane, B12 8AF', miles: 1.6 },
    gp: { name: 'Acocks Green Medical Centre', detail: 'B27 6QJ', miles: 0.4 },
    pharmacy: { name: 'JHL Pharmacies', detail: 'B27 6QJ', miles: 0.4 },
    library: { name: 'South Yardley Library', detail: 'B25 8LT', miles: 0.8, href: 'https://www.birmingham.gov.uk/directory_record/5149/south_yardley_library' },
    park: { name: 'Redhill Rocket Park', miles: 0.6 },
  },
  {
    slug: 'ward-end', name: 'Ward End',
    rail: [{ name: 'Stechford', miles: 1.0 }, { name: 'Adderley Park', miles: 1.3 }],
    busStops: 8,
    jobcentre: { name: 'Washwood Heath Jobcentre Plus', detail: '295 Washwood Heath Road, B8 2XX', miles: 0.8 },
    gp: { name: 'Ward End Medical Centre', detail: 'B8 2JN', miles: 0.2 },
    pharmacy: { name: 'iPharm Pharmacy', detail: 'B8 2JL', miles: 0.2 },
    library: { name: 'Ward End Library', detail: 'B8 2HF', miles: 0.2, href: 'https://www.birmingham.gov.uk/directory_record/5156/ward_end_library' },
    park: { name: 'Ward End Park', miles: 0.2 },
  },
];

export const areaSlug = (name: string) => name.toLowerCase().replace(/ /g, '-');
