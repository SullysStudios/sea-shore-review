# Sea Shore Housing × FORMA

**Archive, 22 December 2026.** The site no longer uses the FORMA scene, Essentials bundle, water images or skyline described below, and `public/forma` has been removed. `scripts/compose-ssh.cjs`, `scripts/art/water.py` and `check.py` belong to that earlier design and will not run against the current site. The files are in the git history. `DESIGN.md` describes the current design. The area map sources below still apply.

## Current room and service pages

The CLI source is [FORMA 1.3.0](https://github.com/SullysStudios/FORMA-Web-assets/tree/d721f3b). The connected MCP catalogue also supplied Wave Edge, Layer Ascent, Chapter Rail and Ribbon Tabs presets. These are local adaptations using the existing Calm timings. No hosted player is required.

| Where | Patterns and adaptations |
| --- | --- |
| Homepage | Filmstrip Index selects example interiors. Strip Cascade reveals the selected photo, leaving text and controls in place. Hover Columns expands a room in the desktop gallery. |
| Room viewer | Tile Fall opens the photo. Cube Turn moves in both directions. Press Bloom and Progress Pill give feedback. |
| Shared navigation | Tab Indicator follows focus and hover. The mobile drawer staggers its links. Chapter Spy highlights section links. |
| Find housing and referrals | Milestone Track and Chapter Rail connect the steps. The eligibility and charge summary stays outside the animated sequence. |
| Our homes | Waypoint Line connects the city centre to the chosen area. The room list shares the hero transition. |
| Contact and resident help | Copy Check confirms a clipboard write alongside each contact link when supported. |
| Illustration | Layer Ascent separates the Birmingham skyline layers. Wave Edge, Liquid Divide and Wave Loom inform the SVG lines. |

Run `node scripts/check-gallery.mjs http://127.0.0.1:4321/` against the built site with Playwright Chromium installed. Set `CHROMIUM_PATH` to use a local browser. This checks both motion preferences, keyboard wraparound, rapid input, independent photo selections and focus return.

## Earlier design archive

The historical register refers to earlier designs. The current site uses interior examples only.


[Implementation register](register.csv) · [Catalogue](catalogue.csv) · [Page plan](pages.csv) · [Editable Composer scene](sea-shore.json)

## From Composer to a housing website

Open sea-shore.json in FORMA Composer to inspect the desktop and phone layers. The scene starts from Undercurrent. Tidal Field supplies the cyan mesh and Light Caustics adds a screened shader at 16% opacity. A cyan field gives the ink and indigo heading room on the left. The phone layout places the wave below the heading. The live player has a pause control. Reduced motion, data saving where supported and script-free visits use stills.

The text and task links live in Astro. The mobile menu, room gallery, document links and native disclosures all retain a usable HTML path. The room directory presents a single selected photo. The second crop from the earlier Filmstrip Index trial looked like a duplicate. The old Doorways and Paper Cut effects are documented in the register as replaced.

## Where the library runs

The register records 29 verified placements of 22 resources in the private build. These include 11 direct uses of FORMA exports or settings, 2 code ports and 16 design or interaction adaptations. Multiple placements can use one resource. “Direct” includes an exported Composer project, layers within it, timing data and Essentials installers. “Adapted” describes local work based on the pattern. “Replaced” preserves earlier work for comparison. “Source only” includes the property detail gallery and manual submit state. Published properties and callback persistence require separate verification.

- The home scene comes from scripts/compose-ssh.cjs, public/forma/sea-shore.mjs and the two WebP stills. The Calm profile supplies CSS timing and layer settings.
- The exported Essentials bundle contains the original Studio Footer, Smooth Accordion, Common Ground, Workshop Features, Bar chart reveal and Submit States installers. The last runs on the server form with manual state control. Its sample submission timer stays disabled.
- The policy index uses Common Ground with direct PDF downloads. The adjacent summary can open independently. Support and professional referrals use Workshop Features disclosures. The footer returns focus to the page heading.
- The customer handbook, referral and allocation policy and data protection policy in public/documents supply preview wording. Contact numbers and email from handbook page 12 remain provisional. Verify service copy, contacts, opening hours, legal details, privacy and accessibility notices with the service owner before release.

## Water, photographs and distance

The cyan field carries the FORMA scene on the home page. A single 1920 × 1280 water image stays fixed behind the site at 11.5% opacity. It is an original rendering of light refracted by a rippling surface. Regenerate it with `python scripts/art/water.py` using NumPy, SciPy and Pillow. All room photography comes from the housing team. The large image and stacked navigation borrow the emphasis on one architectural photograph at a time from [McAlpine](https://www.commarts.com/webpicks/mcalpine-house) and [Kala](https://kawaki.co.in/case-studies/kala-design).

### How the photos open

[Tile Fall](https://github.com/SullysStudios/FORMA-Web-assets/blob/d721f3b176605025da344f9d8bdbf5040610ed8f/dist/components.js#L3022) supplies the normalised distance from the pointer. [Strip Cascade](https://github.com/SullysStudios/FORMA-Web-assets/blob/d721f3b176605025da344f9d8bdbf5040610ed8f/dist/components.js#L3055) informs the column offsets. Both placements are adaptations. The original canvas scene switches stay in FORMA. In SSH, [FLIP](https://css-tricks.com/animating-layouts-with-the-flip-technique/) and [Codrops’ expanding grid](https://tympanus.net/codrops/2017/11/08/expanding-grid-item-animation/) informed the move from thumbnail bounds to a full image. Nine or fifteen temporary pieces share one source and resolve into a single photograph. The browser opens a native dialog immediately. Escape, arrow keys, previous and next work during the transition. Reduced motion skips the pieces. Without JavaScript, links open the image.

The listing and cover also opt in to native cross-document transitions with a matching photo name on property routes. This is a source-only adaptation of Smooth view change. It is separate from the gallery effect. Unpublished listings are excluded from the owner build.

### Choosing a FORMA data visual

The task is to compare how far eight areas are from the same point. A counter would hide the other seven distances. A ring would imply a share of a whole. Neither a trend chart nor occupancy statistics have supporting data here. Horizontal bars share a zero baseline, use a single scale up to the furthest point and sort nearest first. The original FORMA Bar chart reveal installer animates them on entry. SSH supplies the markup, values, CSS and linked map. Following [Datawrapper’s accessibility guidance](https://www.datawrapper.de/docs/how-we-make-sure-our-charts-maps-and-tables-are-accessible) and [locator map patterns](https://www.datawrapper.de/docs/how-to-create-tooltips-in-locator-maps), every distance stays visible in text. Touch, focus or pointer selection also updates the large reading and the map. The script-free list still includes all eight values.

The owner-confirmed service list in `src/data/areas.ts` also supplies Find housing. No resident or property coordinates are used. The outlined district includes places outside SSH coverage. Only the dots represent service areas. The north-up sketch is illustrative and gives no indication of availability, journey time or walking routes.

- [ONS December 2024 Birmingham boundary](https://github.com/open-innovations/uk-wards-2024/blob/b06d3de2c56436bcee64d1474a34d9dbea2a9b38/LAD_DEC_24_UK_BSC.geojson) via Open Innovations. Extract feature E08000025 and transform longitude and latitude to EPSG:27700 with pyproj, always_xy=True. The SVG uses x = (E − 398000) / 60 and y = (302000 − N) / 60.
- [OS Open Names via Alasdair Rae](https://github.com/alasdairrae/gb-places/tree/2a9c89418dc26c9686a9ee7bfffcde40a0cf313a/csv-zip) supplies populated-place grid references, rounded to metres. Select the Birmingham entries, including Hodgehill for Hodge Hill. [Victoria Square](https://www.wikidata.org/wiki/Q5765413) at approximately 52.47961° N, 1.903° W gives E406685 N286858. Divide straight-line grid distance by 1,609.344 and display one decimal mile.
- Contains Ordnance Survey data © Crown copyright and database right 2017, 2024. Contains Royal Mail data © Royal Mail copyright and database right 2017. Contains National Statistics data © Crown copyright and database right 2017, 2024. [Open Government Licence v3](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). No third-party map scripts or geolocation requests.

## Reproduce and verify

Use a trusted checkout of [FORMA d721f3b](https://github.com/SullysStudios/FORMA-Web-assets/tree/d721f3b176605025da344f9d8bdbf5040610ed8f). The exporter runs the upstream build scripts locally. It writes the editable scene, runtime, Essentials and motion tokens. It validates the FORMA file round trip. Regenerate the stills separately after visual changes by capturing the scene at 1.3 seconds at 1440 × 560 and 390 × 490 without controls.

```sh
node scripts/compose-ssh.cjs ../forma-source
pnpm build
pnpm test
python3 docs/forma/check.py
```

The optional reference browser lives only in the private preview. After copying the built client to the owner-only Site and supplying its static callback explanation, generate the browser inside that copy. It offers the editable project, all 394 resources, 228 active template thumbnails, grouping and filters, and links to the source and FORMA tools. The static callback page accepts no personal data. The public SSH source uses a server-side validation prototype.

```sh
python3 docs/forma/showcase.py /path/to/owner/site/dist ../forma-source
python3 docs/forma/check.py /path/to/owner/site/dist ../forma-source
python3 -m http.server 4813 --bind 127.0.0.1 --directory /path/to/owner/site/dist
# In another terminal with Playwright Chromium installed
node docs/forma/preview.mjs
```

The inventory covers 240 templates across 22 groups including 12 retired, 124 working Essentials across 14 groups, eight CLI page kits, eight Composer starters, six Builder bundles, four recipes and four motion profiles. Bundles include other resources. The connected search service reported a subset of 118. The registry and repository snapshot agreed on 240 template slugs. Original screening used metadata and source review with deeper inspection of selected items. The browser shows thumbnail references and source links, with working examples linked to their destinations.

## Evidence and maintenance

The register identifies SSH source ee646fb and private build 2e18bb2. The subsequent owner-only packaging commit adds the case study to those same SSH pages. Preview evidence combines source inspection with local Chromium checks of the deployed artefact. Tests cover the 17 SSH HTML pages, width checks at 320, 390, 768 and 1360 pixels, mobile and desktop task flows, keyboard interaction, rendered photos, reduced motion and scene playback. Public deployment remains unverified.

When a placement changes, update its route, source revision, build, relationship, observed behaviour and next check. Keep catalogue and page references aligned. Re-run the checks against a matching build and record public deployment independently. Reconcile upstream registry changes before updating the pinned version.
