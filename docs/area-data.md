# Area guides and help numbers: where the facts come from

Checked 22 December 2026. Used by `/areas/`, `/help/`, the referral quick guide
and the postcode finder.

## Rules

- Distances are straight lines from **one central point in each area**
  (`src/data/areas.ts`), never from a home. The Jobcentre lookup used a
  postcode at that point.
- Nothing may be worked out from a property address.
- A number or place goes on the site only after it has been read at its source.

## Sources (`src/data/nearby.ts`)

| Field | Source |
| --- | --- |
| Rail stations, bus stops | Department for Transport NaPTAN, `naptan.api.dft.gov.uk`, ATCO area 430 (Open Government Licence) |
| Jobcentre Plus | DWP "Find your nearest Jobcentre Plus", looked up for each central postcode |
| GP and pharmacy | NHS Organisation Data Service (ORD API): nearest active record |
| Libraries | Birmingham City Council library pages and temporary closures page |
| Parks | OS Open Greenspace, "Public Park Or Garden" (contains OS data © Crown copyright and database right 2026) |
| Postcode district centres (`districts.ts`) | postcodes.io, from the ONS Postcode Directory (Open Government Licence) |

Trams are left out: NaPTAN also lists stops that have not opened yet.

## Help numbers (`src/data/helplines.ts`)

Each line carries the page it was read on. Re-read all of them, then update
`checkedOn`, at least every three months.

## When to check again

- Every three months, and whenever a resident or referrer says something is wrong.
- Acocks Green Library was listed as closed when checked. Look again first.
