# AR Travels app — Version 2

## What's new
- English, Portuguese and Bangla language selector.
- Admin dashboard preview at `admin.html`.
- Sample enquiry list, status filters and status-change interaction.
- Owner-only admin requirement documented.

## Important security and data limitations
The admin page is a front-end preview only. It has no real authentication, and its sample requests are not customer data. Do not treat the page URL as private or publish real personal data there.

The customer request form currently opens the customer's email app using `mailto:`. It does not automatically store enquiries. For real launch, connect a backend such as Supabase:
1. Create a Supabase project.
2. Enable email/password authentication and create only the owner's account.
3. Create a `requests` table with appropriate fields.
4. Enable Row Level Security (RLS); allow anonymous users to insert only validated requests, and allow only the owner's authenticated user to read/update them.
5. Keep service keys out of browser code; only use the public anon key with correctly configured RLS.
6. Replace the email-only form and demo admin data with secure database operations.
7. Add a privacy notice and retention policy compliant with GDPR before collecting real customer details.

## Test locally
From this folder run `python -m http.server 8000`, then open `http://localhost:8000`.
Open `admin.html` for the dashboard preview.

## Free hosting
Upload the files to a GitHub repository and enable GitHub Pages from `main` / root. HTTPS is required for installable PWA behavior.

## Install on phones
- iPhone: open the HTTPS site in Safari → Share → Add to Home Screen.
- Android: open the HTTPS site in Chrome → Install app / Add to Home screen.

This is a Progressive Web App (PWA), not yet a native App Store / Google Play Store application.


## Version 3 — team access planning
- Admin dashboard now shows an owner role plus two sample employee roles: Booking Staff and Document Staff.
- Planned live permissions:
  - Owner: full access, staff invitations, role management, all requests and settings.
  - Booking Staff: access booking enquiries and update booking status; no staff or security settings.
  - Document Staff: access document-service enquiries assigned to them; no staff or security settings.
- These roles are a UI/planning preview only. No actual user accounts or access controls have been created.

## Recommended secure implementation
Use Supabase Auth + Postgres Row Level Security (RLS). Owner creates/invites staff; each person signs in with an individual account. Store role and assignment data in the database, and enforce every permission in RLS policies (not just by hiding buttons in the interface). Do not store passwords in the app or expose a service-role key in browser code.
