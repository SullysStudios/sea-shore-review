# Adding and changing properties

This guide is for staff and for AI assistants. Everything about a home (its
details and photos) lives in one folder:

```
src/content/properties/
  _template/        copy this to start a new home (it never appears on the site)
  hall-green/
    details.md      the facts, in plain labelled lines
    photo-01.jpg    photos, added with the photo command below
    photo-02.jpg
```

Each folder becomes a page at `/accommodation/<folder-name>/` and a card on
**Accommodation** and **Find housing**.

## The rules (the site checks these and refuses to build if one is broken)

1. **Never the address.** No house number, street name or postcode anywhere:
   not in the folder name, the name, the area, the description or a photo
   description. Use the area, for example "Hall Green, Birmingham".
2. **No tenant information.** No names, no photos with people or their
   belongings, no details from tenant files.
3. **No live availability.** Do not say which rooms are free.
4. **Real photos only,** with the hidden data removed. Always add photos with
   the photo command, which strips GPS location and camera data. Never use
   outside photos of the building, the front door or the street, as they show
   where the home is.
5. **No prices.** Home pages do not show rent or charges. The standard service
   charge is stated once, in `src/data/site.ts`. Each page asks
   people to call or request a callback instead. A pound sign, "per week" or a
   price line stops the build.
6. **Facts need checking.** A home can only be published once
   `facts_checked_by` names who checked it.

## Add a new home

1. Copy the `_template` folder. Rename the copy after the area, in lowercase
   with dashes, for example `kings-heath`. No numbers.
2. Open `details.md` in the new folder and fill in each line.
3. Add photos (run this in the website folder):
   ```
   pnpm add-photos kings-heath "C:\path\to\Kitchen.jpeg" "C:\path\to\Bedroom 1.jpeg"
   ```
   It prints lines to paste under `photos:`. Write a short description of each
   photo (what it shows, at least 15 characters). The first photo is the main one.
4. Preview it: `pnpm dev`, then open http://localhost:4321/accommodation/.
   Drafts show there with a yellow "Draft" label. They never appear on the live site.
5. When it is right, fill in `facts_checked_by` and set `published: true`.

## Change something

- **Details:** edit the line in `details.md`. Write the longer description
  below the second `---` line.
- **Add a photo:** use `pnpm add-photos` as above, then paste and describe it.
- **Remove a photo:** delete its three lines in `details.md` and delete the file.
- **Change the main photo:** move its lines to the top of the `photos:` list.
- **Take a home off the site:** set `published: false`.

## The fields

| Field | What to put | Needed? |
| --- | --- | --- |
| `name` | Area plus type, such as "Hall Green shared house" | Yes |
| `area` | Area name only, such as "Hall Green, Birmingham" | Yes |
| `type` | `Shared house`, `Self-contained flat`, `Studio` or `Other` | Yes |
| `bedrooms` | Number of bedrooms | To publish |
| `bathrooms` | Number of bathrooms | No |
| `features` | Short list, such as "Garden" or "En-suite bedroom" | No |
| `summary` | One or two sentences for the card, up to 200 characters | Yes |
| `facts_checked_by` | Who checked the details | To publish |
| `published` | `true` to show on the live site | Yes |
| `photos` | List of `file`, `description` and `credit` | One, to publish |

## Check your work

Run `pnpm test` and `pnpm build` in the website folder. If something breaks a
rule, the message names the folder and the line to fix.

## Notes for AI assistants

- Only use property photos and property facts. Source folders for these homes
  also hold tenant files: do not open, copy or quote them.
- Look at each photo before adding it. Skip outside views, photos showing
  people, names or personal belongings, and anything that identifies the street.
- Do not add prices, and do not invent facts or features. Leave a field out, or keep the home
  as a draft, when you are not sure.
- Leave `published` and `facts_checked_by` for a person to set.
