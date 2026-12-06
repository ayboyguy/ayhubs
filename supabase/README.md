# Ayhubs portfolio backend

This Supabase migration creates the portfolio CMS schema and its access rules:

- Projects, including draft/published state, featured ordering, project details, links, and image URL fields.
- Skills and experience entries, each with a public visibility flag.
- The singleton founder profile and website settings.
- An `admin_users` allowlist that gates all management writes.

Public visitors can only read published projects, skills, and experience. Profile and site identity are public. Only authenticated users explicitly listed in `admin_users` can change portfolio data. No service-role key is needed in a browser.

## Apply the migration

The schema is installed in the Supabase project named `ayhub` (`dzznvswxecumbvnmixax`). The project was restored to apply the migrations. Do not use a different project unless it is the intended portfolio backend.

With the Supabase CLI installed, from the project root:

```powershell
supabase link --project-ref dzznvswxecumbvnmixax
supabase db push
```

Alternatively, run the migration files in timestamp order from `migrations/` in the intended project's Supabase SQL Editor.

## Create the first admin

1. Invite or create the administrator in Supabase Authentication.
2. In the SQL Editor, add that account to the allowlist, replacing the email:

```sql
insert into public.admin_users (user_id)
select id
from auth.users
where lower(email) = lower('you@example.com')
on conflict (user_id) do nothing;
```

Check that the statement inserted one row. An account not present in `admin_users` can sign in but cannot manage portfolio data. Never expose a Supabase `service_role` key in the frontend.

## Frontend connection

The admin login, project manager, homepage project section, and project listing page use `client.js` and the publishable browser key. The publishable key is expected to be public; never put a `service_role` key in frontend code.

Run the workspace from a local web server (not by opening the HTML files as `file://` URLs) so browser authentication and API requests work. From the project root:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000/bossman/code.html`. Add the first administrator account to `admin_users` before using the dashboard.

The homepage and About page contact forms insert messages into `contact_messages`. Public visitors can submit messages but cannot read them; only authenticated portfolio admins can view, mark read, or archive them. Each message gets a server-generated `created_at` timestamp. Reply opens a prefilled `mailto:` draft in the admin's email app; it does not send email directly from the website.

Published projects with a Live Demo URL show a sandboxed website preview when opened. The cover image is used when there is no demo URL; some sites block embedding, in which case visitors can use the Live Demo link instead.

Storage uploads and management of skills, experience, profile, and site settings are not connected yet.
