# CareConnect — Handoff

**Snapshot:** 25 Dec 2026. This file describes the current working tree and its latest prototype behavior. The project is a frontend prototype; its demo behaviors are not production services.

> **Rebuild in progress (26 Dec 2026).** The prototype is being rebuilt with Laravel + React (Inertia) + Supabase, to be hosted on Railway. The new app and its setup guide are in `careconnect/` (backend rules done, pages are interim until the design references arrive); the flow map and text inventory are in `docs/rombak/`. Everything below describes the current live version, which is unchanged.

## 1. Project description

CareConnect is a bilingual static web prototype for a social care and well-being service. A care seeker can describe care needs, find and compare fictional caregivers, submit a simulated booking, and explore continuity tools. Caregiver and administrator demo roles are available through a role switcher.

## 2. Features implemented in the current code

- Responsive landing page and application shell with desktop, tablet, and mobile layouts; English/Indonesian language switch, smooth scrolling, and a capsule-style header on scroll.
- Public landing page with sign-in/sign-up entry points; a local prototype account flow lets users choose family or caregiver role at sign-up or sign-in, then gates application routes until that demo session begins. Demo role switching remains available, including an administrator demo.
- Caregiver search, filters, sort, profiles, comparison of up to three caregivers, match explanations, verification labels, and remote profile images.
- Multi-step assessment for category, person, support needs, schedule, optional requested start date, known service area, and budget. The language preference is not asked or scored. Recovery support has an “other” option with a required description.
- Care compatibility score uses five weights: needs 35, category 20, schedule 15, location 20, and budget 10 (total 100).
- Booking request form includes a phone number and care address, schedule, date, cost estimate, and explicit simulation consent. A blank assessment date is not copied to the booking; the booking form proposes a date that can be changed.
- Simulated accept/decline/status flow, booking history, and local notifications for a new request, acceptance, and serious incident. The notification list is in the header role menu.
- Chat is available in the UI after a booking is confirmed, active, or completed. Chat messages are stored in the same browser’s local state.
- Care plan editor and display share a simple person-and-goals format with version/change history.
- Daily report asks visit type, date, mood, support provided, optional photo, incident/concern, and family note. The report can describe a clinic visit without routine, meal, or medication checkboxes. Serious incidents display a red urgent badge and create a local notice.
- Handover notes and care history. Seeker-side handover/report history can include eligible bookings for the same seeker and recipient name; caregiver views remain scoped to their booking.
- Care contacts page stores email addresses locally and provides a `mailto:` link. It has no family account, circle posts, permission controls, or automatic email delivery.
- Safety information, feedback, caregiver schedule/profile tools, administrator tools, browser-local demo data, and reset-to-seed action.

## 3. Work currently in progress

- The current prototype includes the mentor revisions and the newly added local account-entry flow. The latest changes need deployment verification after push.
- No real backend or external service work is underway because the repository contains no server/API implementation or provider configuration.

## 4. Features not complete

- Production registration, credential verification, account recovery, identity checks, and session security. The current sign-in/sign-up flow is simulated and does not save or verify passwords.
- Real payment processing.
- Backend persistence and cross-device data sharing for bookings, plans, reports, photos, handovers, contacts, and chat.
- Real-time caregiver/client notifications and email delivery. Email contacts use the visitor’s email app via `mailto:`; no message is sent by the site.
- Production image handling, compression, retention, access control, and quota management. Report photos are data URLs in browser localStorage and are limited by the form to 700 KB before encoding.
- Production geocoding or arbitrary-area service matching. Assessment text accepts only a known suggested area; booking text that does not match a known area is stored without a matching area.
- Full validation across every browser and complete manual end-to-end verification of the requested flows.

## 5. Structure and important files

```text
index.html                 Static entry point and script/style loading order
README.md                  Project notes and run/deploy guidance
HANDOFF.md                 Current implementation and follow-up status
css/styles.css             Design tokens, shared UI, responsive styling
js/data.js                 Fictional caregivers, categories, needs, and seed data
js/store.js                Demo state, localStorage, bookings, and derived helpers
js/ui.js                   Shared UI, translation dictionary, formatters, modals
js/matching.js             Search and weighted match scoring
js/app.js                  Hash router, shell, navigation, notifications, events
js/start.js                Application startup
js/pages/landing.js        Public landing page
js/pages/auth.js           Local prototype sign-in/sign-up and role selection
js/pages/find.js           Search, assessment, matches, comparison
js/pages/passport.js       Caregiver profile/passport
js/pages/booking.js        Booking list/detail/request and prototype chat
js/pages/care.js           Care plan, reports, history, handovers
js/pages/circle.js         Email care contacts prototype
js/pages/trust.js          Safety and feedback
js/pages/dashboards.js     Role dashboards
js/pages/caregiver.js      Caregiver dashboard/profile tools
js/pages/admin.js          Administrator tools
vendor/                    Bundled chart library, icon subset, fonts
```

## 6. Technologies

- Plain HTML, CSS, and browser JavaScript; no build step or package manifest is required for the static app.
- Hash-based client-side routing and browser `localStorage`.
- Chart.js, a Lucide icon subset, Plus Jakarta Sans assets under `vendor/`, and a Font Awesome stylesheet from cdnjs.
- GitHub Pages is configured for static publishing.

## 7. Database and configuration

- There is no server database, backend service, or API integration in the inspected code.
- Demo application state and the simulated signed-in role use the `careconnect.v1` localStorage key; password fields are not stored. The selected language is stored separately under `cc-language`.
- No secrets or environment-variable files are required by this frontend. Do not put credentials in client-side files.
- Caregiver images use remote Unsplash URLs in `js/data.js`. Font Awesome CSS is also remote, so those assets require network access. Images are illustrative and are not verified photos of the fictional profiles.
- Repository: `Gimboraflesia/caregiverITFEST27`. Previously published GitHub Pages URL: `https://gimboraflesia.github.io/caregiverITFEST27/`.

## 8. Known bugs and limitations

- The latest committed changes may be unavailable on GitHub Pages until the Pages deployment completes.
- This is a browser-local prototype: sign-in and sign-up are simulated, passwords are not stored or verified, and session identity/role remain in this browser only. There is no backend authentication, shared accounts, or real booking service.
- Browser storage can be exhausted by report image data. No server upload, compression pipeline, or retention policy exists.
- Caregiver photos and fonts/icons depend on remote assets and can fail to load. The photos are illustrative rather than profile-verified.
- Assessment supports only the fixed list of known service areas. Booking currently permits unmatched text but then stores an empty canonical area.
- Chat and notices are local demo state; no real-time transport or privacy/security layer exists.
- Email contacts only open a user’s email app. They do not automatically share reports or send an invitation.
- No full browser-flow validation was performed for this change set.

## 9. Latest changes

- Added optional assessment start date and a recovery “Something else” description.
- Removed language preference from assessment and scoring; adjusted score weights to five factors totaling 100.
- Added known-area suggestion validation in assessment and removed the standalone language filter.
- Added caregiver photos, booking phone/address, local role notifications, and post-acceptance chat access.
- Simplified care plan to person and goals; simplified report questions for appointment and other support visits; added optional report photo and urgent incident notice.
- Scoped seeker care continuity lookup across eligible bookings for the same person.
- Replaced family-circle posts/permissions with local email contacts and `mailto:` actions; exposed contacts in seeker navigation.
- Updated landing copy, README, and this handoff to reflect these changes.
- Reworked tablet navigation, removed the phone-sized photo gallery side-scroll, tightened small-screen wrapping, and constrained grid/table content to its container to prevent page-level horizontal overflow.
- Added top clearance to the scrolled capsule header, compacted the mobile account control, constrained score legend copy/score columns, increased mobile section spacing, and gave continuity cards clear Font Awesome icon tiles.
- Shortened the landing bottom-navigation label and adjusted mobile header gaps, logo size, CTA padding, language control, and account button sizing for narrow screens.
- At widths up to 600px, the landing header uses compact search and language controls, a fixed account button, and a bounded width while retaining accessible labels, to keep every control inside the viewport.
- Replaced missing email icons with the supported mail-check icon on the landing support card and care-contact screens. Bottom navigation uses filled Font Awesome icons, highlights the current page or landing section, and gives the active or hovered item a clear accent background.
- Simplified the scrolled tablet and desktop capsule by hiding the expanded section links and secondary app link, shortening language/account controls, and keeping the account avatar inside a fixed control.
- Added concise bilingual descriptions to care category cards on the landing page and assessment, with tighter card spacing to keep the choices easy to scan.
- Shortened the bilingual landing hero headline and summary, reduced the three proof-point labels, and tuned hero text width and spacing across tablet and mobile breakpoints.
- Removed the touch tap highlight from bottom navigation while preserving a visible terracotta focus indicator for keyboard users.
- Reworked the landing hero with descriptive in-home care and caregiver service terms in both languages, added matching page title and search/social descriptions, and widened the heading measure to keep it balanced on small screens.
- Added public landing-page sign-in/sign-up actions, a shared local demo account flow with family and caregiver role selection at both sign-up and sign-in, protected app routes, and a sign-out action. The flow stores no passwords and does not verify credentials.
- Split family account setup into account and contact stages, and caregiver setup into account, profile, care-service, and review stages. The role can be selected at sign-in or sign-up using the same email flow.
- Refined all native select controls with consistent spacing, a clear custom caret, focus/hover states, and touch-sized styling across forms, filters, and role selectors.
- Caregiver signup now creates a browser-local caregiver profile from the submitted name, email, service, skills, area, rate, experience, availability, introduction, and certificate. New profiles start pending and stay out of search until an administrator approves them.
- Added an administrator caregiver-application queue with applicant details, approve and request-changes actions, caregiver status notifications, a caregiver review-status screen, and profile editing before resubmission after changes are requested. Returning sign-in to a registered caregiver email reconnects that local caregiver profile.
- Added short entrance motion to rendered page content and interactive controls, with reduced-motion support.
- Expanded Indonesian strings for assessment, booking, caregiver profile, care plan and daily-report forms so labels and placeholders follow the selected language.
- Added a demo payment record for accepted bookings. The family can choose a simulated method; the booking records paid/unpaid status without collecting payment details or charging money.
- Reworked booking chat into left/right message bubbles with distinct sender and recipient colors, and stores each message’s role for consistent alignment when the other demo role opens the thread.
- Replaced browser-native select popups across the app with styled custom dropdowns that retain the original form values and change handlers. Long lists include search; selection, outside click, upward placement, keyboard navigation, touch targets and required-field feedback are supported.
- Changed the language control to display the active locale (`ID` or `EN`) and added Indonesian translations for additional assessment and profile form labels and placeholders.
- Expanded the booking payment area with an itemized estimate, booking/schedule summary, payment states, demo receipt reference and timestamps. Demo bank transfer and e-wallet choices record a demo payment; cash is marked due until the caregiver confirms receipt.

## 10. Next steps

1. Walk through caregiver signup → admin application review → approval or requested changes → caregiver profile/dashboard, and confirm the profile fields carry through.
2. Walk through assessment → booking → caregiver acceptance → demo payment → chat from both roles → plan → report/photo → handover.
3. Check responsive layout, image loading, reduced-motion behavior, and both language modes on every changed form.
4. If production behavior is required, select and configure backend services for authentication, database/storage, chat, notifications/email, and payment; keep credentials server-side.
5. Commit and push the reviewed prototype revisions, then confirm the GitHub Pages deployment.
