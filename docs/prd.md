# Generation Prompt — SJPP Kerala Website

Copy everything below the line into a fresh session to rebuild this site.

---

Build a complete, working, production-ready bilingual (English and Malayalam) public welfare website for **Sadharan Janatha Parivar Party (SJPP), Kerala**. This is a real site, not a mockup, not a plan, not a prototype. Every feature listed must actually function against a real backend.

## 1. App type and stack

- **Type:** Web application. Desktop-first, fully responsive down to 375px.
- **Stack:** React 18 + TypeScript + Vite + Tailwind CSS + shadcn/ui.
- **Routing:** `react-router-dom` v7. All routes declared in a single `src/routes.tsx` with a `RouteConfig` structure. Unknown paths render a bilingual 404 page.
- **Backend:** Supabase — Auth, Postgres, Storage, and Edge Functions. No localStorage or mock data for anything that must persist.
- **Icons:** `lucide-react` only. **No emoji anywhere** in titles, headers, navigation, buttons, or labels.
- **Toasts:** `sonner` only.
- **State:** React Context + hooks. No Redux.

## 2. Design system — "Editorial Kerala"

Editorial magazine modernism spliced with Kerala civic print heritage: oversized serif headlines, ink-on-paper restraint, forest green and saffron used as print accents rather than fills.

**Colour tokens** (define as CSS variables in `src/index.css`, expose as semantic Tailwind tokens):

| **Token**  | **Value** |
| :--------- | :-------- |
| Primary    | `#103E34` |
| On Primary | `#FFFFFF` |
| Accent     | `#FF9933` |
| On Accent  | `#172D27` |
| Background | `#F8FAF7` |
| Foreground | `#172D27` |
| Muted      | `#FFF8EB` |
| Border     | `#7E9184` |
| Secondary  | `#093D34` |

**Typography:**

- Headings: `DM Serif Display`, weight 400, Georgia fallback.
- Body: `Manrope`, weights 400/500/600/700, system-ui fallback.
- Malayalam: `Noto Sans Malayalam`, weights 400/500/600/700, with increased line height. Never truncate Malayalam mid-word.

**Visual language:**

- Core signature: editorial print rules. Hairline rules span the full column width as section markers. Headlines set tight with negative tracking. The flag accent appears only as small solid marks (a saffron square, a green square) beside labels.
- Material: paper-flat surfaces. Depth comes from layered full-bleed photography and thin rules, never from stacked shadows.
- Containers and buttons: near-square corners. Solid forest-green fill for primary actions, warm ivory panels for secondary blocks, text links with offset underline for tertiary actions.
- Layout rhythm: asymmetric magazine grid with wide outer margins. Dense text columns alternate with full-bleed photography bands. Accent colour appears in roughly one element per viewport.

**Animation:**

- Entrance: headline lines rise 20px and fade in sequence, 600ms, ease-out.
- Interaction: buttons lift 2px and deepen in tone; photographs scale 1.04 inside fixed frames on hover, 600ms.
- Scroll: sections fade and translate up 16px on viewport entry, staggered 60ms per item.
- Respect `prefers-reduced-motion`.

**Forbidden:**

- No decorative horizontal rules placed before headings.
- No gradients, glassmorphism, or frosted panels.
- No pill-shaped cards or stacked drop shadows.
- No raw Tailwind colour classes (`bg-blue-500`). Semantic tokens only.
- No dynamic class construction via string concatenation — Tailwind cannot see those and they silently break.
- `md:` is the only responsive breakpoint. Do not use `sm:`, `lg:`, `xl:`, `2xl:`.

## 3. Bilingual requirement

- Every user-visible string exists in **both English and Malayalam**: navigation, headings, body copy, form labels, placeholders, validation errors, empty states, buttons, dialogs, footer, legal pages.
- Language switcher sits in the header immediately after the Login button. It displays **"M"** when English is active and **"E"** when Malayalam is active.
- Switching is instant, with no page reload, and persists in `localStorage` under `sjpp.language`.
- Implement as a `LanguageProvider` exposing `lang`, `setLang`, `toggleLang`, `t(key)`, and `pick(bilingualObject)`.

## 4. Routes and pages

Fifteen routes plus a catch-all:

| **Route**          | **Page**                            |
| :----------------- | :---------------------------------- |
| `/`                | Home                                |
| `/about`           | About SJPP                          |
| `/employment`      | Employment program and registration |
| `/student-welfare` | Student welfare                     |
| `/schemes`         | Government schemes directory        |
| `/social-service`  | Social service                      |
| `/contact`         | Contact                             |
| `/login`           | Unified login                       |
| `/account`         | Applicant portal                    |
| `/dashboard`       | Administrator dashboard             |
| `/privacy`         | Privacy Policy                      |
| `/terms`           | Terms and Conditions                |
| `/disclaimer`      | Disclaimer                          |
| `/faq`             | FAQ                                 |
| `*`                | Bilingual 404                       |

### 4.1 Header and navigation

- Organisation mark and name on the left. The mark is a **labelled placeholder** — do not fake a logo.
- Links: Home, About SJPP, Employment, Student Welfare, Government Schemes, Social Service, Contact.
- Actions: Saved Schemes button showing the live count of locally saved schemes; Login button; language switcher.
- Mobile: hamburger opening a `Sheet` drawer containing all links and actions. Every item closes the drawer on click. The drawer is controlled by React state, not by routing.

### 4.2 Home page

- **Hero carousel:** six authentic Kerala community and professional photographs, auto-rotating every 5 seconds with crossfade. Controls: previous, next, pause/play, thumbnail strip. Supports touch swipe and keyboard arrows. Pauses on hover and when `prefers-reduced-motion` is set.
- **Headline in national colours:** "No Degree?" in saffron, "No Problem." in white, "Find Your Job." in green, with the Malayalam equivalent.
- Supporting paragraph explaining the 6–12 month placement timeline.
- Primary CTA "Register for Free" scrolls to the registration form. Secondary CTA "Already registered? Check status" scrolls to the status tracker.
- A mandatory, plainly worded disclaimer about placement terms directly under the CTAs.
- Teaser sections linking to About, Employment, Student Welfare, Schemes, and Social Service.

### 4.3 Employment page

- Eligibility block: minimum age 18, all educational backgrounds accepted including no formal education.
- Photographic category grid across trade, service, technical, agricultural, and office sectors — 16 categories total.
- Four-step guidance strip explaining the process.
- **Registration form** with these fields: Full Name, Email, Mobile (+91, 10 digits), Date of Birth, District (all 14 Kerala districts), Educational Qualification (from "No formal education" through "Postgraduate"), Skills, Job Interests, Work Experience (including "Fresher"), Resume upload (optional PDF, max 2 MB), and a mandatory Terms and Privacy checkbox.
- Validation runs on both client and server. Under-18 is blocked. Duplicate email and phone are detected and reported inline before submission.
- **Confirmation screen** after submit: the unique Registration ID with a copy button, the submission timestamp, and the current status.
- **Status stepper:** Registered → Profile Review → Skill Matching → Placement Support.
- **Status tracker:** lookup by Registration ID plus email.

### 4.4 Student welfare page

- Audience is students aged 10 to 18.
- Content covers educational support, school supplies, scholarship awareness, career counselling, digital literacy, and academic mentoring.
- CTA "Enquire About Student Welfare" opens WhatsApp at `+91 8075005115` with a prefilled message.
- **No employment data is collected from minors.**

### 4.5 Government schemes directory

- 22 central government schemes applicable in Kerala.
- Each scheme card and detail dialog shows: name, photograph, plain-language summary, benefits, eligibility, who is not eligible, required documents, indicative amount, interest terms, application procedure, form-filling help, common mistakes, official portal link, application link, tracking guidance, helpdesk details, and the last verified date.
- Real-time keyword search, category filter (18 categories), and eligibility filter (12 tags).
- Bookmark schemes to `localStorage` under `sjpp.savedSchemes`, viewable without logging in.
- Per-scheme WhatsApp share button.

### 4.6 Social service page

- Framed as "Together for Kerala".
- Twelve service areas: food distribution, medical assistance coordination, blood donation awareness, senior citizen support, disaster relief, volunteer initiatives, and similar.
- CTAs "Become a Volunteer", "Request Assistance", and "Contact Our Team", each opening WhatsApp with a distinct prefilled message.

### 4.7 About and Contact

- About: vision, mission, values, and focus on employment, education, public welfare, and Kerala community development.
- Contact: WhatsApp `+91 8075005115`, a contact form, operating hours, and a location reference. **Do not invent a street address or an email address.**

### 4.8 Legal pages

Privacy Policy, Terms and Conditions, Disclaimer, and FAQ. The Disclaimer must state plainly that SJPP is an independent organisation and is not a government body, and that scheme information is guidance rather than an official application channel.

### 4.9 Login, applicant portal, admin dashboard

- **Single login screen** serving both applicants and administrators. Split-screen layout: forest-green editorial panel carrying the organisation mark on one side, form on the ivory side.
- Applicants sign in with email, registration ID, or username, plus password.
- **Administrator** is restricted to the designated account. Public registration and auto-elevation are strictly prohibited.
- **Applicant portal** shows the submitted registration details and the status stepper.
- **Administrator dashboard** shows metric cards (Total Registrations, Profiles Under Review, Skill Matching, Placement Support) and a district-wise breakdown across all 14 Kerala districts. Read-only in this phase, and the page must say so on screen.

### 4.10 Floating WhatsApp widget

Fixed bottom-right button linking to `https://wa.me/918075005115`, with a contextual prefilled message that changes by page.

## 5. Backend

### 5.1 Enums

```sql
create type user_role as enum ('user', 'admin');
create type registration_status as enum ('registered', 'profile_review', 'skill_matching', 'placement_support');

```

### 5.2 Tables

**`profiles`** — `id uuid` PK referencing `auth.users`, `email`, `phone`, `role user_role` default `'user'`, `created_at`, `updated_at`. Auto-created by a `handle_new_user` trigger on `auth.users`.

**`registrations`** — `id uuid` PK, `registration_id text` UNIQUE, `user_id uuid` FK to `auth.users`, `full_name`, `email` UNIQUE, `phone` UNIQUE, `date_of_birth date`, `district`, `qualification`, `skills`, `job_interests`, `work_experience`, `resume_path`, `resume_name`, `status registration_status` default `'registered'`, `status_updated_at`, `terms_accepted boolean` (must be true), `created_at`, `updated_at`.

**`login_attempts`** — `id bigserial`, `identifier`, `succeeded boolean`, `created_at`. Used for rate limiting.

Constraints: email stored lowercase; phone must match `^\+91[6-9][0-9]{9}$`; `terms_accepted` must be true; age must be 18 or over, enforced server-side against Asia/Kolkata time.

Registration ID format: `SJPP-YYYY-XXXXXXXX`, where the year is taken in the Asia/Kolkata timezone.

### 5.3 Row Level Security

Enable RLS on **every** table. Applicants may read only their own registration row. Only administrators may read all rows. No public read access to any table.

### 5.4 RPCs

- `get_registration_status(p_registration_id text, p_email text)` — returns the matching registration's status without exposing other rows.
- `check_registration_availability(p_email text, p_phone text)` — returns `jsonb` with `email_taken` and `phone_taken`. Granted to `anon` and `authenticated` so the form can warn about duplicates without reading data.
- `admin_dashboard_stats()` — returns `total`, `by_status`, `by_district`, and `recent`. **Execute must be revoked from `anon` and `public`, and granted only to `authenticated`.**

### 5.5 Storage

Private bucket `resumes`, 2 MiB limit, `application/pdf` only. Anonymous and authenticated users may insert. Only administrators may select or delete.

### 5.6 Edge Functions

**`register-applicant`** — rate limited to 12 requests per hour per IP. Validates every field server-side, creates the auth user with the service role key, inserts the registration row, and returns `registration_id`, `status`, and `created_at`. Returns structured error codes: `validation_failed` (with a per-field map), `duplicate`, `rate_limited`.

**`applicant-login`** — rate limited to 8 failures per 15 minutes per identifier. Resolves the identifier (email, administrator alias, or registration ID) to an email, then returns `access_token` and `refresh_token`. The frontend calls this and then `supabase.auth.setSession`.

The service role key is read from the Edge Function runtime environment only. It must never appear in any file, in browser code, or in a response.

### 5.7 Administrator account

Provision the verified administrator privately using the settings described in the README.

## 6. Business rules

- **Age:** minimum 18, evaluated against Date of Birth in Indian Standard Time. Under-18 submissions are rejected on the server, not just the client.
- **Duplicates:** normalise phone to `+91` plus 10 digits and email to trimmed lowercase. Enforce uniqueness on both at the database level. Show a bilingual duplicate message with a link to the status tracker.
- **Status:** every valid registration gets an immutable unique Registration ID. The tracker reflects true database state only — never a simulated or optimistic status.
- **Uploads:** reject anything that is not a PDF or exceeds 2 MB, with a clear bilingual message.
- **Backend unreachable:** show an honest service notice and offer a direct WhatsApp registration link. Never silently fall back to local storage.
- **Unauthorised admin access:** reject, end the session, and redirect to login.

## 7. Content data

**22 schemes:** PMMY, Stand-Up India, PMEGP, PM-KISAN, Kisan Credit Card, PM Vishwakarma, PM SVANidhi, PMAY-Urban, PMAY-Gramin, Ayushman Bharat PM-JAY, PM Ujjwala Yojana, Atal Pension Yojana, PM Suraksha Bima Yojana, PM Jeevan Jyoti Bima Yojana, Sukanya Samriddhi Yojana, National Scholarship Portal, DAY-NRLM, SHG Bank Loan, PM Surya Ghar, PM Kaushal Vikas Yojana, Startup India, PM Jan Dhan Yojana.

**18 categories:** business-loans, women-empowerment, agriculture, education, scholarships, housing, healthcare, employment, insurance, pension, senior-citizens, disability, small-business, self-employment, rural-development, social-welfare, financial-inclusion, renewable-energy.

**12 eligibility tags:** student, farmer, woman, senior, disability, youth, shg, micro-enterprise, urban, rural, low-income, informal-worker.

**14 Kerala districts:** Thiruvananthapuram, Kollam, Pathanamthitta, Alappuzha, Kottayam, Idukki, Ernakulam, Thrissur, Palakkad, Malappuram, Kozhikode, Wayanad, Kannur, Kasaragod.

**Qualifications:** No formal education, Primary, Secondary (SSLC), Higher Secondary (Plus Two), ITI, Diploma, Undergraduate, Postgraduate.

**Experience:** Fresher, Under 1 year, 1–3 years, 3–5 years, 5–10 years, Over 10 years.

## 8. Honesty constraints — non-negotiable

- **Do not fabricate** statistics, testimonials, achievements, office addresses, email addresses, phone numbers, or staff names. If a fact is not supplied, leave it out or mark it as a placeholder.
- **Label planned versus completed** activities explicitly. Do not present a planned programme as an operating one.
- **No payment or donation collection** anywhere on the site.
- Scheme information must be limited to well-established facts. Where an exact amount, rate, or deadline cannot be confirmed from an official source, use qualitative wording instead of inventing a figure.
- Link only to official government domains. Stamp every scheme with `verifiedOn: '2026-12-23'`.
- The organisation mark is a labelled placeholder, not a fabricated logo.

## 9. Acceptance criteria

1. Language switches instantly from the header, with all text and validation messages updating without a reload.
2. An eligible user aged 18 or over can submit the registration form and receive a unique Registration ID.
3. Under-18 and duplicate email or phone submissions are blocked, with a clear bilingual reason.
4. An applicant can retrieve their genuine status using their Registration ID and email.
5. Visitors can search, filter by category and eligibility, bookmark, and share schemes.
6. Student welfare and social service buttons open WhatsApp with the correct prefilled message.
7. The administrator can sign in and see aggregate registration statistics and district distribution.
8. The hero carousel auto-rotates every 5 seconds and supports manual navigation, swipe, and pause.
9. The site renders correctly at 375px, 768px, 1024px, and 1920px, with Malayalam text never clipped or truncated.
10. `npm run lint` passes with no errors.

## 10. Out of scope for this phase

- Online donations and payment gateway integration.
- Live recruiter job posting and automated candidate matching.
- OTP SMS gateway integration.
- Public account creation for non-applicants.
- Submitting applications to government portals from within the site.
- Administrator editing of applicant records, resume access, and data export.