# Handing this version to the client's website repository

Written 23 December 2026. `main` in this repository is the approved version of the Sea Shore Housing website. It is not live anywhere. Going live is a separate job for the owner's side: see `docs/domain-cutover.md`.

## Bring it across

1. Make sure the client's repository is **private**. This repository and its history include photos of homes that are not published yet.
2. In a clone of the client's repository, start a branch and fetch this version:

   ```sh
   git switch -c new-website
   git remote add review https://github.com/SullysStudios/sea-shore-review.git
   git fetch review main
   git log --oneline -1 review/main
   ```

3. If the two repositories share history, run `git merge review/main` and settle any conflicts.
4. If git says the histories are unrelated, do not force the merge. List what the client's repository has that this one lacks, and agree what to keep:

   ```sh
   git diff --stat HEAD review/main
   ```

   Then replace the files on your branch with this version, and add back anything you agreed to keep:

   ```sh
   git rm -r --quiet .
   git checkout review/main -- .
   ```

5. Commit, open a pull request in the client's repository, and run the checks below before merging. If that repository deploys by itself when `main` changes, turn that off first.

## Checks to run

Use Node 26.14 and pnpm 12.26.

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm audit
pnpm build
node scripts/check-search.mjs preview
```

The gallery check needs Playwright's browser and a running copy of the site. Start `pnpm preview` in a second window, then run `node scripts/check-gallery.mjs` with the address it prints.

The plain build is a preview: it shows a banner and asks search engines to stay away. Build with `PUBLIC_PREVIEW=0` only for launch. Never put a build made with `PUBLIC_SHOW_DRAFTS=true` online.

## Decided

The site says residents pay a weekly service charge but does not show the amount. The team gives it when people enquire. The wording is in `serviceCharge` in `src/data/site.ts` and the pages that use it.

## Still open before go-live

- [ ] Privacy notice: lawful basis, how long information is kept, the ICO registration number, a contact for data protection questions, and how to complain to the ICO.
- [ ] Accessibility statement: known issues.
- [ ] Someone reads texts and WhatsApp messages sent to 07309 246744, and WhatsApp is set up on that phone. It is the contact for people who cannot phone.
- [ ] Updated handbook and policies. The 12 PDFs in `public/documents/` still have old contact details and older wording on rent and charges.
- [ ] Referral and appeal times, repair targets and house rules checked against the new handbook.
- [ ] The tour and gallery tried on real iPhone and Android phones.
- [ ] The main pages tried by a person who uses a screen reader.
- [ ] The rest of the owner's list in stage 4 of `docs/domain-cutover.md`, and the launch-day list in `docs/search-and-indexing.md`.
