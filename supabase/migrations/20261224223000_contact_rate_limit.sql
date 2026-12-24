-- DB-backed contact rate limit (24 Dec 2026): the in-memory per-instance
-- counter on Vercel serverless reset constantly, so 10 submissions in a
-- row passed. Counting rows by hashed IP in Postgres is instance-proof.
alter table public.contact_inquiries
  add column if not exists ip_hash text;

create index if not exists contact_inquiries_ip_hash_created_idx
  on public.contact_inquiries (ip_hash, created_at desc);

create or replace function public.submit_contact_inquiry(
  p_name text,
  p_email text,
  p_whatsapp text,
  p_project_type text,
  p_budget text,
  p_message text,
  p_ip_hash text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  recent_count integer;
begin
  -- Serialize submissions from the same IP so a parallel burst cannot
  -- slip past the count check.
  perform pg_advisory_xact_lock(hashtext(coalesce(p_ip_hash, 'unknown')));

  select count(*) into recent_count
  from public.contact_inquiries
  where ip_hash = p_ip_hash
    and created_at > now() - interval '10 minutes';

  if recent_count >= 5 then
    return 'rate_limited';
  end if;

  insert into public.contact_inquiries
    (name, email, whatsapp, project_type, budget, message, ip_hash)
  values
    (p_name, p_email, nullif(p_whatsapp, ''), p_project_type,
     nullif(p_budget, ''), p_message, p_ip_hash);

  return 'ok';
end;
$$;

revoke all on function public.submit_contact_inquiry(text, text, text, text, text, text, text)
  from public;
grant execute on function public.submit_contact_inquiry(text, text, text, text, text, text, text)
  to anon, authenticated;
