# Kingz Auto Care homepage: why each section is there

Use this to explain the design to your boss or the client. Do not upload this file to the domain.

| # | Section | What moves | Why we use it |
|---|---|---|---|
| – | **Header** | Gear-shift menu button, scroll progress bar, live "Open / Closed" | Phone number and opening status are visible at all times. Most auto repair visitors want to call. |
| – | **Garage menu** | A roller shutter drops; each link is a numbered "bay" | A menu that only an auto shop would have. It copies the red bay signs on their real building. |
| 1 | **Hero banner** | Real car photos drive in front of the real shop, brake, switch lights off and on, blink, drive on; the next car arrives. Headlight switch. | Says who, where and what in seconds, with tap-to-call, directions and the rating on large screens. The shop photo proves it is a real place. |
| 2 | **Service ticker** | Moving strip with tyre tread; speeds up on scroll | Shows the range of work at a glance before anyone reads. |
| 3 | **About us** | Photo wipes in, dashboard gauges | Builds trust: a real shop at a real address. The gauges turn facts (rating, reviews, hours, days) into something quick to read. |
| 4 | **Our services** | Photo on every card. Hover (or scroll to it on a phone) zooms to the part with a target marker; each icon also moves. | Answers "can you fix my problem?". Tapping a card fills in that service on the contact form. |
| – | **Night traffic** | Cars with headlights pass in two lanes against a city skyline | A visual break that says "all makes, all models". |
| 5 | **Why choose us** | A real SUV photo rises on a two-post lift; its lights come on and markers show each reason | Gives reasons to pick Kingz: German and performance work, quick oil changes, walk-ins, one stop. |
| 6 | **Our process** | Scrolling drives the car through four stops | Removes the worry of "what happens when I show up?". |
| 7 | **German & performance** | Showroom: pick a car and it drives in. Headlight, hazard and brake switches, rev button, tachometer | Their speciality, and something visitors can play with. |
| 8 | **Inside the shop** | Photo strip (swipe on phones) | Real photos prove the shop exists. |
| 9 | **Reviews** | Counting score | 788 reviews is their strongest selling point. Links to Google so visitors can check. |
| 10 | **Service areas** | A small car drives the route to each town | Tells nearby drivers they are covered and helps local search (Mesquite, Garland, Dallas, Balch Springs, Sunnyvale). |
| 11 | **Amenities** | Slide-in | Practical questions: wheelchair access, parking, payment, language help. |
| 12 | **FAQs** | Open and close | Answers common questions so calls are about booking, not basics. Helps search too. |
| 13 | **Contact, hours, map** | Today's hours highlighted, glowing open sign | Everything needed to visit. The form opens a text or email on the visitor's own phone, so no server setup is needed. |
| 14 | **Final call to action** | Car drives across the road | A last chance to call or get directions before leaving. |
| – | **Footer** | – | Address, phone, links, Facebook and Groupon. |
| – | **Phone call bar** (mobile) | Slides up after the first screen | Call and Directions stay under the thumb. |

## Confirm with the client before going live

- Owner's name, and who "Tony" is (named on the page only through a customer review).
- Years in business (left off the page).
- Service areas: Garland, Dallas, Balch Springs and Sunnyvale are suggestions.
- Process wording, especially "we explain, then start after your go-ahead".
- Service descriptions (written from the service list; no prices, warranty or certification claims).
- Used tyres, language assistance (which languages?) and tap-to-pay.
- "KINGZ AUTO CARE 2" is listed at 1308 US-80 Frontage Rd, Mesquite, (214) 377-7397. Is it theirs, and should the page mention it?
- A proper logo file. The header emblem is cropped from a photo of their sign.
- Permission to use the photos. See the list under "Photos" below.
- Review count and rating are typed into the page (4.8 / 788, 7 Dec 2026) and do not update by themselves.

## Going live on the new domain

1. Upload `index.html` and the `assets` folder. Nothing to build or install.
2. After approval, delete the `noindex` line near the top of `index.html` so Google can list the site.

## Car images (read before going live)

| Files in `assets/img/cars/` | Taken from |
|---|---|
| `car-*.webp` (7 side views that drive) | https://aveora.com.au/fleet/ |
| `studio-*.webp` (9 angled shots on service cards) | https://combinedcars.com/fleet/ |

**These belong to those businesses unless you or your agency own them.** Get written permission, or replace them
with your own images, before this page goes on a live domain. They show chauffeur fleet cars, not cars Kingz has
worked on, and the page says they are for illustration.

To replace a driving car: supply a side view facing right with a transparent background. The wheel and lamp
positions for each file are listed at the top of `assets/js/main.js` and must be measured again for a new picture.

## Photos

All from the Google Maps listing of the Gus Thomasson shop.

| File in `assets/img/` | Used in | Uploaded to Google by |
|---|---|---|
| `shop-exterior.webp` | About | The business |
| `shop-bays.webp` | Photo strip (detail of the exterior photo) | The business |
| `shop-lobby.webp` | Photo strip | The business |
| `shop-lift.webp` | Photo strip | A customer (Enad Tayeb). Confirm it is this location. |
| `logo.webp` | Header and footer | Cropped from a customer photo (Jayla Hunt) of the sign at the second location |

`other-location-photos/` holds two pictures that show KINGZ AUTO CARE 2 (1308 US-80), not this shop.
They are not on the page. Do not upload that folder.
