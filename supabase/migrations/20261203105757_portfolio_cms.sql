-- Applied as migration version 20261203105757.
create table public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
revoke all on table public.admin_users from anon, authenticated;

create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_portfolio_admin() from public, anon;
grant execute on function public.is_portfolio_admin() to authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.set_updated_at() from public, anon, authenticated;

create table public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) > 0),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  category text not null,
  status text not null default 'In Progress'
    check (status in ('Completed', 'In Progress', 'Experimental', 'Archived')),
  short_description text not null default '',
  overview text not null default '',
  problem text not null default '',
  objectives text not null default '',
  features text[] not null default '{}',
  contribution text not null default '',
  process text not null default '',
  challenges text not null default '',
  tech_stack text[] not null default '{}',
  github_url text,
  demo_url text,
  cover_image_url text,
  gallery_urls text[] not null default '{}',
  is_featured boolean not null default false,
  is_published boolean not null default false,
  display_order integer not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index portfolio_projects_public_order_idx
  on public.portfolio_projects (display_order, published_at desc)
  where is_published;
create index portfolio_projects_featured_idx
  on public.portfolio_projects (display_order)
  where is_published and is_featured;

create table public.portfolio_skills (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) > 0),
  category text not null,
  display_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (category, name)
);

create table public.portfolio_experience (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) > 0),
  role text not null default '',
  organization text not null default '',
  summary text not null default '',
  started_on date,
  ended_on date,
  is_current boolean not null default false,
  display_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ended_on is null or started_on is null or ended_on >= started_on),
  check (not is_current or ended_on is null)
);

create table public.portfolio_profile (
  id smallint primary key default 1 check (id = 1),
  display_name text not null default '',
  headline text not null default '',
  bio text not null default '',
  interests text[] not null default '{}',
  social_links jsonb not null default '{}'::jsonb
    check (jsonb_typeof(social_links) = 'object'),
  updated_at timestamptz not null default now()
);

create table public.site_settings (
  id smallint primary key default 1 check (id = 1),
  brand_name text not null default 'Ayhubs',
  slogan text not null default 'Explore. Build. Innovate.',
  updated_at timestamptz not null default now()
);

insert into public.portfolio_profile (id, display_name, headline)
values (
  1,
  'Ayyub Animashaun',
  'Technology enthusiast. Developer. Aspiring Cybersecurity Specialist.'
)
on conflict (id) do nothing;

insert into public.site_settings (id)
values (1)
on conflict (id) do nothing;

create trigger portfolio_projects_set_updated_at
before update on public.portfolio_projects
for each row execute function public.set_updated_at();

create trigger portfolio_skills_set_updated_at
before update on public.portfolio_skills
for each row execute function public.set_updated_at();

create trigger portfolio_experience_set_updated_at
before update on public.portfolio_experience
for each row execute function public.set_updated_at();

create trigger portfolio_profile_set_updated_at
before update on public.portfolio_profile
for each row execute function public.set_updated_at();

create trigger site_settings_set_updated_at
before update on public.site_settings
for each row execute function public.set_updated_at();

alter table public.portfolio_projects enable row level security;
alter table public.portfolio_skills enable row level security;
alter table public.portfolio_experience enable row level security;
alter table public.portfolio_profile enable row level security;
alter table public.site_settings enable row level security;

grant select on table
  public.portfolio_projects,
  public.portfolio_skills,
  public.portfolio_experience,
  public.portfolio_profile,
  public.site_settings
to anon, authenticated;

grant insert, update, delete on table
  public.portfolio_projects,
  public.portfolio_skills,
  public.portfolio_experience,
  public.portfolio_profile,
  public.site_settings
to authenticated;

create policy "Public can read published projects"
  on public.portfolio_projects for select to anon, authenticated
  using (is_published);
create policy "Admins can read all projects"
  on public.portfolio_projects for select to authenticated
  using ((select public.is_portfolio_admin()));
create policy "Admins can insert projects"
  on public.portfolio_projects for insert to authenticated
  with check ((select public.is_portfolio_admin()));
create policy "Admins can update projects"
  on public.portfolio_projects for update to authenticated
  using ((select public.is_portfolio_admin()))
  with check ((select public.is_portfolio_admin()));
create policy "Admins can delete projects"
  on public.portfolio_projects for delete to authenticated
  using ((select public.is_portfolio_admin()));

create policy "Public can read published skills"
  on public.portfolio_skills for select to anon, authenticated
  using (is_published);
create policy "Admins can read all skills"
  on public.portfolio_skills for select to authenticated
  using ((select public.is_portfolio_admin()));
create policy "Admins can insert skills"
  on public.portfolio_skills for insert to authenticated
  with check ((select public.is_portfolio_admin()));
create policy "Admins can update skills"
  on public.portfolio_skills for update to authenticated
  using ((select public.is_portfolio_admin()))
  with check ((select public.is_portfolio_admin()));
create policy "Admins can delete skills"
  on public.portfolio_skills for delete to authenticated
  using ((select public.is_portfolio_admin()));

create policy "Public can read published experience"
  on public.portfolio_experience for select to anon, authenticated
  using (is_published);
create policy "Admins can read all experience"
  on public.portfolio_experience for select to authenticated
  using ((select public.is_portfolio_admin()));
create policy "Admins can insert experience"
  on public.portfolio_experience for insert to authenticated
  with check ((select public.is_portfolio_admin()));
create policy "Admins can update experience"
  on public.portfolio_experience for update to authenticated
  using ((select public.is_portfolio_admin()))
  with check ((select public.is_portfolio_admin()));
create policy "Admins can delete experience"
  on public.portfolio_experience for delete to authenticated
  using ((select public.is_portfolio_admin()));

create policy "Public can read portfolio profile"
  on public.portfolio_profile for select to anon, authenticated
  using (true);
create policy "Admins can insert portfolio profile"
  on public.portfolio_profile for insert to authenticated
  with check ((select public.is_portfolio_admin()));
create policy "Admins can update portfolio profile"
  on public.portfolio_profile for update to authenticated
  using ((select public.is_portfolio_admin()))
  with check ((select public.is_portfolio_admin()));
create policy "Admins can delete portfolio profile"
  on public.portfolio_profile for delete to authenticated
  using ((select public.is_portfolio_admin()));

create policy "Public can read site settings"
  on public.site_settings for select to anon, authenticated
  using (true);
create policy "Admins can insert site settings"
  on public.site_settings for insert to authenticated
  with check ((select public.is_portfolio_admin()));
create policy "Admins can update site settings"
  on public.site_settings for update to authenticated
  using ((select public.is_portfolio_admin()))
  with check ((select public.is_portfolio_admin()));
create policy "Admins can delete site settings"
  on public.site_settings for delete to authenticated
  using ((select public.is_portfolio_admin()));
