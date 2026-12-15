-- Forwarding coupon leads to the sales system (SMASH).
-- The site's server claims a completed lead, posts it to SMASH, then records the result.
-- Both steps go through functions keyed by the lead's unguessable ID, like save_lead.

alter table public.leads
  add column if not exists forward_attempted_at timestamptz,
  add column if not exists forward_attempts integer not null default 0,
  add column if not exists forward_error text,
  add column if not exists smash_contact_id bigint;

-- Returns the lead as JSON and marks an attempt, or null when there is nothing to send:
-- the lead is not complete, was already sent, has an attempt in flight, or has failed 5 times.
create or replace function public.begin_lead_forward(p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  r public.leads;
begin
  update public.leads l
     set forward_attempted_at = now(), forward_attempts = l.forward_attempts + 1
   where l.id = p_id
     and l.status = 'complete'
     and l.forwarded_at is null
     and l.forward_attempts < 5
     and (l.forward_attempted_at is null or l.forward_attempted_at < now() - interval '90 seconds')
  returning l.* into r;
  if not found then
    return null;
  end if;
  return to_jsonb(r);
end;
$$;

-- Records the outcome. A contact ID marks the lead as sent; otherwise the error is kept for staff.
create or replace function public.finish_lead_forward(p_id uuid, p_contact_id bigint, p_error text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.leads l
     set forwarded_at = case when p_contact_id is not null then now() else l.forwarded_at end,
         smash_contact_id = coalesce(p_contact_id, l.smash_contact_id),
         forward_error = case when p_contact_id is not null then null else left(p_error, 500) end
   where l.id = p_id
     and l.forwarded_at is null;
end;
$$;

revoke all on function public.begin_lead_forward(uuid) from public;
revoke all on function public.finish_lead_forward(uuid, bigint, text) from public;
grant execute on function public.begin_lead_forward(uuid) to anon, authenticated;
grant execute on function public.finish_lead_forward(uuid, bigint, text) to anon, authenticated;
