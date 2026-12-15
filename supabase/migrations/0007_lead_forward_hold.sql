-- Coupon leads wait briefly before going to SMASH so the follow-up answers travel with them.
-- completed_at records when the contact step was finished; begin_lead_forward can require a minimum age.

alter table public.leads add column if not exists completed_at timestamptz;

create or replace function public.save_lead(p_id uuid, p jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if length(p::text) > 8000 then
    raise exception 'payload too large';
  end if;
  insert into public.leads as l (id, status, first_name, phone, email, when_coming, party_size, senior,
                                 sms_consent, sms_consent_text, newsletter, extras, source, completed_at)
  values (
    p_id,
    coalesce(nullif(p->>'status',''), 'partial'),
    left(p->>'first_name', 80), left(p->>'phone', 30), left(p->>'email', 200),
    left(p->>'when_coming', 40), left(p->>'party_size', 20), left(p->>'senior', 10),
    coalesce((p->>'sms_consent')::boolean, false), left(p->>'sms_consent_text', 1000),
    coalesce((p->>'newsletter')::boolean, false),
    coalesce(p->'extras', '{}'::jsonb), coalesce(p->'source', '{}'::jsonb),
    case when p->>'status' = 'complete' then now() end
  )
  on conflict (id) do update set
    status = case when l.status = 'complete' then 'complete' else excluded.status end,
    first_name = coalesce(excluded.first_name, l.first_name),
    phone = coalesce(excluded.phone, l.phone),
    email = coalesce(excluded.email, l.email),
    when_coming = coalesce(excluded.when_coming, l.when_coming),
    party_size = coalesce(excluded.party_size, l.party_size),
    senior = coalesce(excluded.senior, l.senior),
    sms_consent = l.sms_consent or excluded.sms_consent,
    sms_consent_text = coalesce(excluded.sms_consent_text, l.sms_consent_text),
    newsletter = l.newsletter or excluded.newsletter,
    extras = l.extras || excluded.extras,
    completed_at = coalesce(l.completed_at, excluded.completed_at),
    updated_at = now();
end;
$$;

drop function if exists public.begin_lead_forward(uuid);

-- Returns the lead as JSON and marks an attempt, or null when there is nothing to send:
-- not complete, completed less than p_min_age seconds ago, already sent, an attempt in flight, or 5 failures.
create or replace function public.begin_lead_forward(p_id uuid, p_min_age integer default 0)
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
     and coalesce(l.completed_at, l.updated_at) <= now() - make_interval(secs => greatest(p_min_age, 0))
     and (l.forward_attempted_at is null or l.forward_attempted_at < now() - interval '90 seconds')
  returning l.* into r;
  if not found then
    return null;
  end if;
  return to_jsonb(r);
end;
$$;

revoke all on function public.begin_lead_forward(uuid, integer) from public;
grant execute on function public.begin_lead_forward(uuid, integer) to anon, authenticated;
