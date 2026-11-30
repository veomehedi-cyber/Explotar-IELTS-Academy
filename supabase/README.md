# Supabase setup

Run these in **Supabase Dashboard > SQL Editor**, in order, once each:

1. `01_schema.sql`: tables, enums, triggers, and the `submit_mock_attempt()` function
2. `02_rls.sql`: Row Level Security, grants and policies
3. `03_seed.sql`: sample data (courses, batches, resources, blog posts, one free mock test)
4. `04_auth_dashboard.sql`: profile auto-create trigger (email + Google), extra profile fields,
   `class_sessions` (upcoming classes), the `student_course_progress` view and dashboard RLS.
   Safe to re-run.

## Auth settings (Supabase Dashboard)

**Authentication > URL Configuration**

- Site URL: `https://explotarielts.com`
- Redirect URLs: `https://explotarielts.com/auth/callback`, `http://localhost:3000/auth/callback`
  (add your Vercel preview URL pattern too, e.g. `https://*-yourteam.vercel.app/auth/callback`)

**Authentication > Sign In / Providers > Google**

1. In Google Cloud Console > APIs & Services > Credentials, create an *OAuth client ID* (Web application).
2. Authorised redirect URI: `https://<PROJECT_REF>.supabase.co/auth/v1/callback`
3. Paste the Client ID and Client Secret into Supabase and enable the provider.

**Authentication > Emails**: the default templates work (they redirect to `/auth/callback?code=...`).
If you write custom templates, link to
`{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=recovery` (or `type=signup`), which also works
when the link is opened in a different browser.

## Routes

| Route | |
|---|---|
| `/login`, `/register`, `/forgot-password` | Email/password + Google. Signed-in users are sent to `/dashboard`. |
| `/reset-password` | Opened from the reset email; sets a new password. |
| `/dashboard/*` | Protected by `middleware.ts` (redirects to `/login?next=...`) and by `requireUser()` in the layout. |

Then sign up once on the site and make yourself an admin (SQL Editor):

```sql
update public.profiles
   set role = 'admin'
 where id = (select id from auth.users where email = 'YOUR_EMAIL@example.com');
```

## Who can do what

| | Not signed in | Signed-in student | Admin |
|---|---|---|---|
| Published courses, batches, resources, blog, stories, reviews, mock tests and questions | read | read | read all, write all |
| `leads` (contact + counseling forms) | **insert only** | insert only | read, update, delete |
| Own `profiles` row | no | read, edit name/phone/avatar/target band/exam date | all |
| Own `enrollments` | no | read | all |
| `class_sessions` of own batch (active/completed enrolment) | no | read | all |
| Own `mock_attempts` | no | read, save answers, delete unsubmitted | read all |
| `mock_answer_keys` | no | no | all |

Scores are written only by `submit_mock_attempt()`, never by the browser.

## Using it in code

```ts
// Server Component / Server Action / Route Handler
import { createClient } from "@/lib/supabase/server";
const supabase = await createClient();
const { data } = await supabase.from("courses").select("*").order("sort_order");

// Client Component
import { createClient } from "@/lib/supabase/client";
const supabase = createClient();
await supabase.from("leads").insert({ source: "contact", full_name, phone, message });

// Mark a mock test (server-side scoring)
await supabase.rpc("submit_mock_attempt", { p_attempt_id });
```

Generate TypeScript types after the tables exist:

```bash
npx supabase gen types typescript --project-id YOUR_PROJECT_REF > lib/supabase/database.types.ts
```
