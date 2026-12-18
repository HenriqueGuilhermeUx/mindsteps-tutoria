-- ECA Digital / Play Age Signals (jan/2027): faixa etária real + fonte e
-- consentimento demonstrável do responsável para menor de 13 sem escola.
-- Idempotente. O código tem fallback se esta migração ainda não foi aplicada.
alter table public.student_profiles
  add column if not exists age_band text,
  add column if not exists age_band_source text,
  add column if not exists guardian_status text;

comment on column public.student_profiles.age_band is
  'under_13 | 13_15 | 16_17 | 18_plus | unknown — uso só p/ experiência adequada à idade';
comment on column public.student_profiles.age_band_source is
  'play_age_signals | declared | school | unknown';
comment on column public.student_profiles.guardian_status is
  'pending | confirmed | not_required';

create table if not exists public.mindsteps_guardian_consents (
  id uuid primary key default gen_random_uuid(),
  student_user_id uuid not null,
  guardian_name text not null,
  guardian_email text not null,
  token_hash text not null unique,
  status text not null default 'pending',
  consent_text_version text not null,
  expires_at timestamptz not null,
  confirmed_at timestamptz,
  confirmed_ip text,
  confirmed_user_agent text,
  created_at timestamptz not null default now()
);

create index if not exists idx_guardian_consents_student
  on public.mindsteps_guardian_consents (student_user_id, status);

-- Acesso só pelo backend (service role), como as demais tabelas.
alter table public.mindsteps_guardian_consents enable row level security;
