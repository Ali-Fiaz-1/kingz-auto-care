# Kingz Auto Care homepage: handoff

Written 2026-12-09 for the next Claude session. Everything here was true when written; check live state before relying on it.

## 1. What this is

A **homepage-only mockup** for a prospective client, **KINGZ AUTO CARE**, an auto repair shop in Mesquite, Texas.
It is **not related to the AM99 website** (that is a different project in `D:\AM99\website`). It only borrows AM99's design style.

| | |
|---|---|
| Folder | `D:\Kingz Auto Care\` (its own git repo; moved out of D:\AM99 on 2026-12-09) |
| Live preview | https://cheerful-dodgerblue-elk-27.hostingersite.com/ |
| GitHub | https://github.com/Ali-Fiaz-1/kingz-auto-care (**private**) |
| Local preview | Claude preview config `kingz` (PHP server on port 8100), or just open `index.html` |
| Stack | Plain HTML + CSS + JavaScript. No build step, nothing to install. Only outside code: Google Fonts, and Lenis smooth-scroll from unpkg (optional). |

The client has **no website today**. This page is the pitch. The user asked for: a **unique** look, **square corners everywhere**,
lots of smooth **auto-themed animation** (cars driving left to right), and **real, photo-real cars**, never drawn ones.
The user's boss "doesn't like simple" pages and said "no one mistake is bearable".

## 2. Status

- Homepage is **finished and live** (deployed 2026-12-07, live files verified byte-identical to local).
- Pushed to the private GitHub repo (one commit, `main`).
- Tested in headless Chrome at 1366×800 and 440×956 (the boss's iPhone 16 Pro Max size): no console errors, no broken images,
  no sideways scroll, no rounded elements, about 60 fps. **Never tested on a real phone.**
- The client has not been shown it yet as far as we know. No domain of its own yet; the user will provide one.
- The page carries `<meta name="robots" content="noindex, nofollow">` on purpose. Remove it only after client approval.

## 3. What was done, in order

1. Read the AM99 design (glass header, mono labels with a diamond, numbered section rules, tactile buttons, split-text reveals).
2. Pulled facts from the client's Google listing (rating, hours, amenities, address) and photos.
3. Built the page: header, garage-shutter menu, hero, ticker, about, services, why us, process, German and performance, photo strip,
   reviews, service areas, amenities, FAQs, contact with hours and map, final call to action, footer, mobile call bar.
4. Added shop photos from the listing (user approved the download), then found two of them were of the **other** shop (section 6).
5. User then said the drawn car looked fake and sent two reference sites. **Replaced every drawn car with real photos**
   (user approved using them). Added the service-card photo hover, night traffic strip, and showroom.
6. Deployed to the new Hostinger domain. Made the private GitHub repo.

## 4. Page structure (top to bottom)

Header and garage-shutter menu, hero (real shop photo, cars take turns driving in), ticker, About, Services (12 cards, photo hover),
Night traffic strip, Why us (SUV on a lift), Process (scroll drives the car), German and performance (showroom + tachometer),
Inside the shop (photos), Reviews, Service areas (sketch map), Amenities, FAQs, Contact + hours + map, final call to action.
[SECTIONS.md](SECTIONS.md) explains **why each section exists** (the user needs this to explain it to the boss) and lists client questions.

## 5. Files and how the cars work

```
index.html                 all content
assets/css/style.css       layout, sections, buttons, menu
assets/css/vehicles.css    car scenes, lights, service-card hover, showroom, traffic
assets/js/main.js          all behaviour (see the CARS table at the top)
assets/img/cars/car-*.webp     7 side views, transparent background, 1400px wide (they drive)
assets/img/cars/studio-*.webp  9 angled shots (service cards)
assets/img/shop-*.webp, logo.webp, favicon.svg
tools/                     helper scripts (section 8)
other-location-photos/     NOT on the site, NOT in git: pictures of the second shop
```

**How a photo car works** (all in `main.js`):
- Each car is one transparent side-view picture. The two wheels are cut out of the same picture as round discs on top of it and **rotated by the exact distance travelled**, so wheels turn at the right speed.
- `CARS` table = for each car: picture height, `wheels` (`[x, y, rim radius]`, rear then front), `ground` (tyre bottom), `head` and `tail` lamp positions, all in 1400px picture coordinates.
- Lamps are glow layers (headlight, beam, tail, brake, amber). The classes `lit`, `braking`, `hazard`, `chirp`, `idling`, `revving`, `fast` turn effects on.
- `Rig` drives one car. Hero cars park exactly over the black saloon already in the shop photo (so there is no double car).
- To add a car: it must be a **side view facing right with a transparent background**. Measure wheel centres (`tools/cars.php`), check them (`tools/wheelzoom.php`), add a `CARS` entry.

## 6. Things to know (easy to get wrong)

- **Second shop.** Google also lists **KINGZ AUTO CARE 2** at **1308 US-80 Frontage Rd, Mesquite, (214) 377-7397**. Customers uploaded its photos
  (red Camaro, evening sign shot) to the main listing. They show "1308" on the wall. They are kept **out** of the page
  (`other-location-photos/`). The page says "All under one roof on Gus Thomasson Rd", not "one shop". **Open question: should the page mention the second shop?** The user has not answered.
- **Car image rights (important).** The 16 car pictures were downloaded from aveora.com.au (side views) and combinedcars.com (angled shots)
  because the user told us to. They belong to those businesses unless the user's agency made them. The live preview is public to anyone with the link.
  **Get permission or replace them before the client uses the site.** The user was asked and has not answered. Never describe them as Kingz's own cars.
- **Photos from customers.** Lift photo (Enad Tayeb) and the logo crop (cropped from a customer photo of the sign) are customer uploads. The logo is only an emblem crop. **Ask the client for the real logo file.**
- **Reviews.** Only one short real quote is on the page (a Google review, Tony named). The other cards are summaries of what reviewers mention.
  Do not invent reviews or quotes. Rating (4.8) and count (788) were true on 2026-12-07 and are typed in by hand.
- **Not confirmed with the client** (so left off the page): owner name, years in business, prices, warranty, certifications. Service areas other than Mesquite are suggestions.
- **Contact form** opens the visitor's own text or email app (to the shop's real number and email). It does not send from the server. Do not "test submit" with real people's details.
- **Hours** are Mon–Sat 8 AM–10 PM, Sun 11 AM–3 PM (Google, 2026-12-07). The "Open / Closed" sign uses Chicago time.
- **Reduce Motion.** If a phone or Windows has "reduce motion" on, the cars stand still on purpose (the page respects it). Tell the user if the boss sees a static page.
- **No rounded corners:** `border-radius: 0 !important` is set globally. Round shapes use `clip-path` (wheels) instead. Do not add rounded styles.
- Prices appear inside two real photos (a $28 oil change banner in the exterior photo, a diagnostics price in the waiting-area photo). Confirm they are current.

## 7. Deploy (works today)

The server is a **shared Hostinger account with about 50 other sites**. SSH alias `pexdel` (key login, no password needed).
**Only ever write into** `~/domains/cheerful-dodgerblue-elk-27.hostingersite.com/public_html`. Never touch any other domain folder.
(The domain root has a file named `DO_NOT_UPLOAD_HERE`: do not put files there.)

From `D:\Kingz Auto Care` in Git Bash:

```
tar -cf - index.html assets | ssh -o BatchMode=yes pexdel 'cd ~/domains/cheerful-dodgerblue-elk-27.hostingersite.com/public_html && tar -xf - && find . -type d -exec chmod 755 {} + && find . -type f -exec chmod 644 {} +'
```

- Upload **only** `index.html` and `assets/`. Never `SECTIONS.md`, `HANDOFF.md`, `tools/`, `README.md` or `other-location-photos/`.
- Keep the remote command in **single quotes** (double quotes make Git Bash expand `~` on the PC).
- Hostinger's "Coming soon" `default.php` is still there; `index.html` wins over it. Leave it.
- After deploying, compare file hashes with the live site (`curl` each file) and run a browser check.
- CSS/JS links have no version number, so browsers or the CDN may show old files. Hard refresh (Ctrl+F5), or add `?v=2` to the links.
- Moving to the client's own domain later: same files, no server code, no database.

## 8. How to test

- Local: start the `kingz` preview (or open `index.html`), look at 1366×800 and **440×956**.
- Full-size screenshots: `tools/shoot.js` drives headless Chrome (`C:\Program Files\Google\Chrome\Application\chrome.exe`) over its debugging port.
  Usage: `node tools/shoot.js <out-dir> <width> <height> <plan.json>`. A plan is a list of steps (`js`, `wait`, `shot`). It points at `http://localhost:8100/`.
  The built-in browser pane runs slowly when hidden, so it can show the loader or a car still off-screen; do not trust it for animation timing.
- `tools/cars.php` trims side views and finds wheel centres; `tools/wheelzoom.php` draws close-ups to check them (it has the current wheel table in it).

## 9. Open items / sensible next steps

1. Ask the user whether the car pictures may be used (permission or replace). **Blocking before any real launch.**
2. Ask whether to mention the second shop (KINGZ AUTO CARE 2).
3. Get the real logo file; ask the client to confirm services, areas, owner, years in business, and the prices visible in photos.
4. User will give a **final domain**: deploy there the same way, then remove the `noindex` line.
5. Optional later: a real contact form with server-side email, Google Business Profile work (the user mentioned it as an add-on), more pages (the user said "just homepage" for now).

## 10. Working rules from the user

- So far the user has approved every download and every publish in chat. Keep asking first, and say what, from where and how big.
- Do not touch the AM99 website, the AM99 deploy, or any other domain on the shared Hostinger account while working on Kingz.
- Test mobile at 440×956.
- The user is short on disk space (drive D: has about 1.3 GB free). Keep the project small (it is about 1.4 MB). Do not install node modules here.
- Git: the repo uses the same author as the AM99 repo (set locally in this repo). Commit messages end with the Claude co-author line. Only commit or push when asked.

## 10. Inner pages (added 2026-12-13)

New pages: `services.html`, `about.html`, `contact.html`, `book.html`, `privacy.html`, `terms.html`, `thank-you.html`, `404.html`.
- They are **generated**: edit `tools/build.js`, then run `node tools/build.js`. Do not hand-edit those html files. `index.html` is still hand-written.
- Styles `assets/css/pages.css` (after `style.css`), behaviour `assets/js/pages.js`.
- Forms (contact + book) post to `send.php` (PHP `mail()`), with honeypot, consent box and a 20 s rate limit. **Recipient is `MAIL_TO` at the top of `send.php`; it is the agency address while this is a mockup. Change it to the shop's email before handing over.** Mail sending has not been tested (no mail server locally); test once on Hostinger with the agency address.
- Social icons: Facebook is real; Instagram, YouTube, TikTok, X and WhatsApp are `#` placeholders until the client gives real links.
- Privacy and Terms are drafts and must be read by the owner (ideally a lawyer) before launch.
- Deploy now needs: `index.html services.html about.html contact.html book.html privacy.html terms.html thank-you.html 404.html send.php assets`.

## 11. Service pages (added 2026-12-15)

One page per service, all generated from one template. **Do not hand-edit anything in `services/`.**

```
data/services.json              all service content, keyed by slug (add a service = add one entry)
data/site.json                  shop facts, hours, car makes, dashboard-light text
templates/service.html          the ONE page template   (templates/services-index.html = /services/ overview)
templates/partials/             shared header + footer for the generated pages
build.mjs                       run:  node build.mjs   -> services/<slug>/index.html, services/index.html, sitemap.xml, assets/js/services-data.js
assets/css/services.css         styles (reuses the existing tokens/components)   assets/js/services.js   behaviour
assets/img/services/<slug>/     hero.webp, g1.webp..g4.webp   (missing ones get a "PHOTO NEEDED" placeholder .svg; the build lists them)
```

- **Add a service:** copy an entry in `data/services.json` (new slug), add its photos, run `node build.mjs`. The overview, footer links, symptom checker, sitemap and the `book.html?service=<slug>` pre-select all pick it up. `bookValue` must match an option in the booking form select (see `SERVICES` in `tools/build.js`), or add a new option there and re-run `node tools/build.js`.
- **Launch switch:** `NOINDEX = true` at the top of `build.mjs` (also `SITE_URL`). While true every service page is noindex, nofollow and `sitemap.xml` is empty. At launch: set it to false, set the real domain, remove the noindex line from `index.html` and `tools/build.js`, rebuild.
- `services.html` is now a redirect to `/services/` (written by `tools/build.js`). Generated pages use root-absolute paths (`/assets/...`), which work on a domain root such as Hostinger.
- Deploy now also needs: `services/ sitemap.xml` (plus `assets/`, already included).
- Photos: no stock photos are in yet. See `assets/img/services/credits.txt` once they are added; commercial-use sources only, no other shop's logo or readable signage.
