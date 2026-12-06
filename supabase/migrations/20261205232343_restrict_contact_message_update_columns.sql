revoke update on table public.contact_messages from authenticated;
grant update (is_read, archived_at) on table public.contact_messages to authenticated;
