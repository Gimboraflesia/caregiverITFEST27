# CareConnect (caregiverIDN27)

Frontend-only prototype for the **Social Care & Well-being** web development competition.
No backend, no database, no API keys. Plain HTML, CSS and JavaScript, with Lucide icons (subset), Chart.js and Plus Jakarta Sans bundled locally under `vendor/`, so it also works offline.

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8080      # then open http://localhost:8080
# or: npx serve .
```

## Deploy

Static files only. Upload the folder to **Vercel** (framework: Other, no build command, output directory `.`) or push to a repository and enable **GitHub Pages**. Routing uses `#/hash` URLs, so no server rewrites are needed.

## Roles (no login)

Use the role menu in the header. Care Seeker (Dewi), Caregiver (choose which caregiver you act as) and Administrator. Data lives in `localStorage` (`careconnect.v1`); "Reset demo data" in the same menu restores the seed.

## What is implemented

| Area | Where |
|---|---|
| Care Compatibility Score (5 weighted factors, explanations, segmented score ring) | `js/matching.js`, `js/ui.js` |
| Care Profile Passport (view, print, edit by caregiver) | `js/pages/passport.js`, `caregiver.js` |
| Care Continuity: Care Plan (versions, acknowledgement), Daily Care Report, Care History (filters, charts, export), Handover Notes (draft from history) | `js/pages/care.js` |
| Search and filter, assessment wizard, ranked matches, comparison | `js/pages/find.js` |
| Booking simulation with status workflow | `js/pages/booking.js` |
| Email care contacts (browser-local contacts and `mailto:` links; no account required) | `js/pages/circle.js` |
| Feedback loop and Trust and Safety (verification, checklist, report a concern) | `js/pages/trust.js` |
| Dashboards: seeker, caregiver, administrator (users, caregivers, verification queue, bookings, complaints, feedback, categories) | `dashboards.js`, `caregiver.js`, `admin.js` |

Score weights: care needs 35, category 20, schedule 15, location 20, budget 10. Language remains visible on caregiver profiles but is not an assessment preference or matching factor.

## Structure

```
index.html
css/styles.css          design tokens and components
js/data.js              dummy caregivers, categories, needs
js/store.js             state, seed data, localStorage
js/ui.js                helpers, modal, toast, score ring
js/matching.js          weighted scoring and search
js/app.js               router, shell, navigation
js/pages/*.js           one file per feature area
vendor/                 Chart.js, Lucide subset, fonts
```

## Honest limits

Verification, booking, invitations, messaging and payments are simulations and are labelled that way in the UI. All people are fictional. Data is per browser and per device.
