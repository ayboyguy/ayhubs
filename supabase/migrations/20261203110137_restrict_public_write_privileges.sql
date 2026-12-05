-- Applied as migration version 20261203110137.
revoke all on table
  public.portfolio_projects,
  public.portfolio_skills,
  public.portfolio_experience,
  public.portfolio_profile,
  public.site_settings
from anon, authenticated;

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
