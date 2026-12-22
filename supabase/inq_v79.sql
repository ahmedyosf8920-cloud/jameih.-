-- ==========================================================================
-- v79 — بوابة استعلام الأسر (صفحة عامة inquiry.html)
-- إضافة فقط: لا يمسح ولا يعدّل أي جدول أو دالة موجودة.
-- يعتمد على: staff_users و _staff_role و _audit (security_audit_backup.sql)
--            و login_attempts و _client_ip و _attempt_locked و _attempt_fail (security_v29.sql)
-- بعد التشغيل:  notify pgrst, 'reload schema';
-- ==========================================================================
create extension if not exists pgcrypto with schema extensions;

-- ملح سري للخادم فقط (لا يُرجع أبدًا) — يمنع تخمين الرقم القومي من الهاش
create table if not exists public.inq_settings(
  id int primary key default 1 check (id = 1),
  salt text not null
);
insert into public.inq_settings(id, salt) values (1, encode(extensions.gen_random_bytes(16),'hex')) on conflict (id) do nothing;

-- نسخة «عامة ومحدودة» من حالة كل أسرة صدر لها كود: لا اسم كامل، لا عنوان، لا هاتف، لا رقم قومي
create table if not exists public.inq_cases(
  case_id       text primary key,
  nid_hash      text not null,
  code_hash     text not null,
  first_name    text,
  status        text,
  note          text,
  appts         jsonb not null default '[]'::jsonb,
  last_received date,
  issued_by     text,
  issued_at     timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  lookups       int not null default 0,
  last_lookup   timestamptz
);
create index if not exists inq_cases_nid_idx on public.inq_cases(nid_hash);
alter table public.inq_settings enable row level security;
alter table public.inq_cases enable row level security;
revoke all on public.inq_settings, public.inq_cases from public, anon, authenticated;

-- ===== مساعدات داخلية (غير متاحة للعامة) =====
create or replace function public._inq_h(p text) returns text
language sql stable security definer set search_path=public, extensions as $$
  select encode(digest((select salt from inq_settings where id=1) || ':' || coalesce(p,''), 'sha256'), 'hex');
$$;
revoke all on function public._inq_h(text) from public, anon, authenticated;

create or replace function public._inq_nid(p text) returns text
language sql immutable as $$
  select regexp_replace(translate(coalesce(p,''), '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹', '01234567890123456789'), '\D', '', 'g');
$$;
revoke all on function public._inq_nid(text) from public, anon, authenticated;

create or replace function public._inq_code(p text) returns text
language sql immutable as $$
  select upper(regexp_replace(coalesce(p,''), '[^A-Za-z0-9]', '', 'g'));
$$;
revoke all on function public._inq_code(text) from public, anon, authenticated;

-- موظف (وليس متطوعًا) — يرجع اسم المستخدم أو يرفض
create or replace function public._inq_staff(p_u text, p_p text) returns text
language plpgsql security definer set search_path=public, extensions as $$
declare r text;
begin
  r := _staff_role(p_u, p_p);
  if r is null then raise exception 'غير مصرح. سجّل الدخول من جديد.'; end if;
  if r = 'متطوع' then raise exception 'هذه الصلاحية للموظفين فقط'; end if;
  return trim(p_u);
end $$;
revoke all on function public._inq_staff(text,text) from public, anon, authenticated;

-- ===== للموظفين =====
-- إصدار (أو تجديد) كود للأسرة. يُرجع الكود مرة واحدة فقط؛ المخزّن هو الهاش.
create or replace function public.inq_issue(p_u text, p_p text, p_case_id text, p_nid text, p_name text)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare u text; n text; alpha text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; raw bytea; code text := ''; i int;
begin
  u := _inq_staff(p_u, p_p);
  if coalesce(trim(p_case_id),'') = '' then raise exception 'معرّف الحالة مفقود'; end if;
  n := _inq_nid(p_nid);
  if length(n) <> 14 then raise exception 'الرقم القومي للحالة لازم يكون 14 رقمًا'; end if;
  raw := gen_random_bytes(8);
  for i in 0..7 loop code := code || substr(alpha, (get_byte(raw, i) % 31) + 1, 1); end loop;
  insert into inq_cases(case_id, nid_hash, code_hash, first_name, issued_by)
    values (trim(p_case_id), _inq_h(n), _inq_h(trim(p_case_id) || ':' || code), left(split_part(trim(coalesce(p_name,'')),' ',1), 30), u)
  on conflict (case_id) do update
    set nid_hash = excluded.nid_hash, code_hash = excluded.code_hash, first_name = excluded.first_name,
        issued_by = excluded.issued_by, issued_at = now(), lookups = 0, last_lookup = null, updated_at = now();
  perform _audit(u, 'بوابة الاستعلام: إصدار كود', jsonb_build_object('case', trim(p_case_id)));
  return jsonb_build_object('code', substr(code,1,4) || '-' || substr(code,5,4));
end $$;
grant execute on function public.inq_issue(text,text,text,text,text) to anon, authenticated;

-- نشر الحالة والمواعيد لمجموعة أسر (تحديث فقط للأسر التي صدر لها كود)
create or replace function public.inq_publish(p_u text, p_p text, p_rows jsonb)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare u text; r jsonb; n int := 0; c int; ap jsonb; lr date;
begin
  u := _inq_staff(p_u, p_p);
  if p_rows is null or jsonb_typeof(p_rows) <> 'array' then raise exception 'بيانات غير صحيحة'; end if;
  if jsonb_array_length(p_rows) > 1500 then raise exception 'عدد كبير — انشر على دفعات'; end if;
  for r in select * from jsonb_array_elements(p_rows) loop
    ap := coalesce((select jsonb_agg(jsonb_build_object(
            'date', left(coalesce(a->>'date',''), 10), 'title', left(coalesce(a->>'title',''), 80),
            'place', left(coalesce(a->>'place',''), 80), 'note', left(coalesce(a->>'note',''), 120)))
          from (select a from jsonb_array_elements(case when jsonb_typeof(r->'appts')='array' then r->'appts' else '[]'::jsonb end) with ordinality t(a,o) where o <= 5) q), '[]'::jsonb);
    lr := case when coalesce(r->>'last_received','') ~ '^\d{4}-\d{2}-\d{2}$' then (r->>'last_received')::date else null end;
    update inq_cases set status = left(coalesce(r->>'status',''), 40), note = left(coalesce(r->>'note',''), 500),
           appts = ap, last_received = lr, updated_at = now()
     where case_id = r->>'case_id'
       and (status is distinct from left(coalesce(r->>'status',''), 40) or note is distinct from left(coalesce(r->>'note',''), 500)
            or appts is distinct from ap or last_received is distinct from lr);
    get diagnostics c = row_count; n := n + c;
  end loop;
  return jsonb_build_object('updated', n);
end $$;
grant execute on function public.inq_publish(text,text,jsonb) to anon, authenticated;

create or replace function public.inq_revoke(p_u text, p_p text, p_case_id text)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare u text; c int;
begin
  u := _inq_staff(p_u, p_p);
  delete from inq_cases where case_id = trim(p_case_id);
  get diagnostics c = row_count;
  perform _audit(u, 'بوابة الاستعلام: إلغاء كود', jsonb_build_object('case', trim(p_case_id)));
  return jsonb_build_object('revoked', c > 0);
end $$;
grant execute on function public.inq_revoke(text,text,text) to anon, authenticated;

create or replace function public.inq_list(p_u text, p_p text)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
begin
  perform _inq_staff(p_u, p_p);
  return coalesce((select jsonb_agg(jsonb_build_object('case_id', case_id, 'issued_at', issued_at, 'issued_by', issued_by,
           'updated_at', updated_at, 'lookups', lookups, 'last_lookup', last_lookup) order by issued_at desc) from inq_cases), '[]'::jsonb);
end $$;
grant execute on function public.inq_list(text,text) to anon, authenticated;

-- ===== عام (بدون تسجيل دخول) =====
-- يحتاج الرقم القومي + الكود معًا. محاولات خاطئة محدودة (نفس آلية التحقق من الإيصال).
create or replace function public.inq_lookup(p_nid text, p_code text)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare n text := _inq_nid(p_nid); cd text := _inq_code(p_code); h text; k text; fk text; r inq_cases;
begin
  fk := 'inqfmt:' || coalesce(nullif(public._client_ip(),''),'unknown');
  if length(n) <> 14 or length(cd) <> 8 then
    if public._attempt_locked(fk) then return jsonb_build_object('ok', false, 'locked', true); end if;
    perform public._attempt_fail(fk); return jsonb_build_object('ok', false);
  end if;
  h := _inq_h(n); k := 'inq:' || substr(h, 1, 20);
  if public._attempt_locked(k) then return jsonb_build_object('ok', false, 'locked', true); end if;
  select * into r from inq_cases where nid_hash = h and code_hash = _inq_h(case_id || ':' || cd) limit 1;
  if not found then perform public._attempt_fail(k); return jsonb_build_object('ok', false); end if;
  update inq_cases set lookups = lookups + 1, last_lookup = now() where case_id = r.case_id;
  return jsonb_build_object('ok', true, 'name', r.first_name, 'status', r.status, 'note', r.note,
    'appts', coalesce((select jsonb_agg(a) from jsonb_array_elements(r.appts) a
                        where coalesce(a->>'date','') !~ '^\d{4}-\d{2}-\d{2}$' or (a->>'date')::date >= current_date - 1), '[]'::jsonb),
    'last_received', r.last_received, 'updated', r.updated_at);
end $$;
grant execute on function public.inq_lookup(text,text) to anon, authenticated;
