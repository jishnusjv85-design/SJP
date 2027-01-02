# SJP Kerala
React + Vite frontend with an authenticated Sites Worker, D1 membership records and private R2 résumé storage. Run npm ci, npm run lint, node worker/test.mjs (Node 24) and npm run build. Apply the versioned Drizzle migrations through Sites. Bind DB and BUCKET. Set SJP_ADMIN_EMAIL to the designated office sign-in email as a private runtime setting. Only trust the authenticated identity headers behind the Sites dispatch boundary. Do not expose this Worker directly.

## Membership
Sign in through the hosted site. Apply at /membership and check /account. For students, a guardian must confirm approval directly with the office. No online payment processing. Staff must verify each payment independently and enter a unique receipt reference at /dashboard. Verify the guardian directly before checking the student approval box. The site records the review time and reviewer. After activation the member can download a PNG membership card. It is not a government ID. Check card numbers against the dashboard.

New applications cost ₹20 through 20 January 2027 in India. From 21 January the regular fee defaults to ₹50 and can be adjusted in the dashboard. Changes apply to new applications only. Adults can apply for employment, under-18 members for student support and both groups for social service. One registration per member per service. The scheme directory and general enquiries remain informational.

The Vercel static build links to the hosted membership portal. The Supabase directory is historical and is not used by this build. Do not deploy the former standalone registration endpoints. Historical records are not imported. The older design brief is superseded by this membership workflow.
