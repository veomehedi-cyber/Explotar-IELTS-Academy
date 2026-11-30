# Supabase setup

Run these in **Supabase Dashboard > SQL Editor**, in order, once each:

1. `01_schema.sql`: tables, enums, triggers, and the `submit_mock_attempt()` function
2. `02_rls.sql`: Row Level Security, grants and policies
3. `03_seed.sql`: sample data (courses, batches, resources, blog posts, one free mock test)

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
| Own `profiles` row | no | read, edit name/phone/avatar | all |
| Own `enrollments` | no | read | all |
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
