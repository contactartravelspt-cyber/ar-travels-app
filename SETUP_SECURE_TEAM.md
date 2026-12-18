# AR Travels V4 — Secure team accounts

## Team model
- 1 owner account (you): full access, including staff invitations.
- 3–5 employee accounts: each employee signs in individually; all employees share the same staff permissions.
- Staff can view/update booking requests. Staff cannot invite users, change roles or deactivate accounts.
- Public visitors can submit enquiries but cannot read customer records.

## Important
The code is prepared, but authentication is NOT live until you create/configure a Supabase project, deploy the Edge Function and complete the owner bootstrap. Do not share the service-role key. Do not publish real customer data before the setup and security checks are complete.

## Setup checklist
1. Create a Supabase project on the free tier (subject to Supabase plan limits).
2. In Authentication settings, disable public sign-ups. Use invitations for employees.
3. In SQL Editor, run `supabase/schema.sql`.
4. Create your owner account in Supabase Dashboard > Authentication > Users. Set a strong unique password and enable MFA if available.
5. Copy the owner auth user UUID and run the one-time owner bootstrap SQL statement at the bottom of `supabase/schema.sql`.
6. Set the project URL and anon/publishable key in `supabase-config.js`. Never put the service-role key there.
7. Deploy the Edge Function:
   `supabase functions deploy invite-staff`
8. Set Edge Function secrets for `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `APP_PUBLIC_URL`. Service-role key stays server-side only.
9. Publish the site over HTTPS. Configure the Auth redirect URL to your deployed `secure-admin.html` URL.
10. Sign in as owner and invite each employee by email. Each invitee sets their own password.
11. Test with one employee account: verify it can see/update enquiries but cannot invite staff or edit profiles. Test an unauthenticated browser cannot read requests.
12. Keep public sign-ups disabled and periodically review/deactivate employee accounts when they leave.

## Current customer form
The existing customer form in `index.html` still uses `mailto:`. To persist real enquiries in Supabase, the next integration step is to replace the mailto submit handler with a validated insert into `booking_requests`. This should be completed before relying on the dashboard for real enquiries.

## Files
- `secure-admin.html`: sign-in and team dashboard UI.
- `secure-admin.js`: Supabase Auth, enquiry list/status updates and owner-only invite action.
- `supabase-config.js`: public project URL + anon key placeholders only.
- `supabase/schema.sql`: tables, trigger and Row Level Security policies.
- `supabase/functions/invite-staff/index.ts`: server-side owner-checked invitation endpoint.
