-- ==========================================================================
-- v81 — خطابات رسمية بأرقام صادر مسلسلة + رمز تحقق (QR) + ترقيم الوارد
-- إضافة فقط: لا يمسح ولا يعدّل أي جدول أو دالة موجودة.
-- يعتمد على: security_audit_backup.sql (_staff_role/_audit) + security_v29.sql (_client_ip/_attempt_*) + inq_v79.sql (_inq_staff)
-- بعد التشغيل:  notify pgrst, 'reload schema';
-- الترقيم: صادر/2026/0001 و وارد/2026/0001 — عدّاد على الخادم، فمفيش رقمين بنفس الرقم حتى من أجهزة مختلفة.
-- ==========================================================================
create table if not exists public.letter_seq(
  year int not null, dir text not null, last int not null default 0, primary key (year, dir));
create table if not exists public.letter_reg(
  id uuid primary key default gen_random_uuid(),
  no text not null unique,
  dir text not null check (dir in ('صادر','وارد')),
  year int not null, seq int not null,
  kind text, party text, subject text, first_name text,
  code text not null,
  issued_by text, issued_at timestamptz not null default now(),
  revoked boolean not null default false, revoked_reason text, revoked_by text, revoked_at timestamptz);
create index if not exists letter_reg_year_idx on public.letter_reg(year, dir, seq);
alter table public.letter_seq enable row level security;
alter table public.letter_reg enable row level security;
revoke all on public.letter_seq, public.letter_reg from public, anon, authenticated;

-- إصدار رقم (صادر أو وارد). بيرجّع الرقم ورمز التحقق (الرمز مهم للصادر بس).
create or replace function public.letter_issue(p_u text, p_p text, p_dir text, p_kind text, p_party text, p_subject text, p_first_name text default null)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare u text; y int; n int; nm text; cd text;
begin
  u := _inq_staff(p_u, p_p);
  if p_dir not in ('صادر','وارد') then raise exception 'نوع غير صحيح'; end if;
  y := extract(year from (now() at time zone 'Africa/Cairo'))::int;
  insert into letter_seq(year, dir, last) values (y, p_dir, 1)
    on conflict (year, dir) do update set last = letter_seq.last + 1 returning last into n;
  nm := p_dir || '/' || y || '/' || lpad(n::text, 4, '0');
  cd := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
  insert into letter_reg(no, dir, year, seq, kind, party, subject, first_name, code, issued_by)
    values (nm, p_dir, y, n, left(coalesce(p_kind,''),60), left(coalesce(p_party,''),160), left(coalesce(p_subject,''),200), left(coalesce(p_first_name,''),40), cd, u);
  perform _audit(u, 'خطاب: إصدار رقم '||p_dir, jsonb_build_object('no', nm, 'kind', p_kind, 'party', left(coalesce(p_party,''),60)));
  return jsonb_build_object('ok', true, 'no', nm, 'code', cd, 'year', y, 'seq', n, 'date', to_char(now() at time zone 'Africa/Cairo', 'YYYY-MM-DD'));
end $$;
grant execute on function public.letter_issue(text,text,text,text,text,text,text) to anon, authenticated;

-- إلغاء خطاب صادر (بيفضل ظاهر في التحقق «ملغي»)
create or replace function public.letter_revoke(p_u text, p_p text, p_no text, p_reason text)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare u text; r letter_reg;
begin
  u := _inq_staff(p_u, p_p);
  select * into r from letter_reg where no = p_no for update;
  if not found then raise exception 'الرقم غير موجود'; end if;
  if r.revoked then return jsonb_build_object('ok', true, 'already', true); end if;
  update letter_reg set revoked = true, revoked_reason = left(coalesce(p_reason,''),200), revoked_by = u, revoked_at = now() where id = r.id;
  perform _audit(u, 'خطاب: إلغاء', jsonb_build_object('no', p_no));
  return jsonb_build_object('ok', true);
end $$;
grant execute on function public.letter_revoke(text,text,text,text) to anon, authenticated;

-- عام: التحقق من خطاب صادر (الرقم + الرمز) — بيعرض الاسم الأول والجهة والموضوع بس، ومحدود المحاولات
create or replace function public.letter_verify(p_no text, p_code text)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare k text; r letter_reg; c text := upper(regexp_replace(coalesce(p_code,''), '[^A-Za-z0-9]', '', 'g')); n text := trim(coalesce(p_no,''));
begin
  k := 'lv:' || coalesce(nullif(public._client_ip(),''),'unknown');
  if public._attempt_locked(k) then return jsonb_build_object('ok', false, 'locked', true); end if;
  if length(c) <> 8 or length(n) < 8 or length(n) > 30 then perform public._attempt_fail(k); return jsonb_build_object('ok', false); end if;
  select * into r from letter_reg where no = n and code = c and dir = 'صادر';
  if not found then perform public._attempt_fail(k); return jsonb_build_object('ok', false); end if;
  return jsonb_build_object('ok', true, 'no', r.no, 'kind', r.kind, 'party', r.party, 'subject', r.subject, 'first_name', r.first_name,
     'date', to_char(r.issued_at at time zone 'Africa/Cairo', 'YYYY-MM-DD'), 'revoked', r.revoked);
end $$;
grant execute on function public.letter_verify(text,text) to anon, authenticated;
