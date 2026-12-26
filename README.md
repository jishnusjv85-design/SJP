# SJPP Kerala

English and Malayalam welfare portal built with React 18, Vite, TypeScript and Supabase. Employment registration is free. Membership and the job card together cost ₹100 per candidate. No online payment is collected here.

## Development

Use Node.js 22 and npm. Run `npm ci`, then `npx vite` for local development. Run `npm run lint` for TypeScript checks and `npm run build` to generate the static site in `dist/`. Configure the host to serve index.html for client-side routes.

## Supabase setup

Without a backend the form can be reviewed but submissions are disabled.

1. In a dedicated Supabase project disable public signup, apply the migrations and deploy both Edge Functions. Set SJPP_ADMIN_EMAIL and optionally SJPP_ADMIN_ALIAS as private Edge Function settings. The functions require the administrator email to be configured.
2. Provision the designated administrator privately in Auth and verify ownership. In a trusted SQL session set the session parameter sjpp.admin_email to the confirmed email and rerun the guarded promotion SQL in that same session. The migration skips promotion without this setting.
3. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in the frontend build environment and rebuild. Keep service role credentials exclusively in the server runtime.
4. Before public launch test access controls, email ownership, file uploads, duplicate prevention, rate limits, applicant status and administrator access. Review the scheme information against official sources.

The original product brief in docs describes planned features. The current implementation and fee policy take precedence.
