-- ==========================================================================
-- v80 — رفع مستندات/صور من بوابة الاستعلام + طابور مراجعة الموظفين
-- إضافة فقط: لا يمسح ولا يعدّل أي جدول أو دالة موجودة.
-- يعتمد على: inq_v79.sql (الجداول والمساعدات _inq_h/_inq_nid/_inq_code/_inq_staff)
-- بعد التشغيل:  notify pgrst, 'reload schema';
-- فكرة العمل: الأسرة ترفع صورة (مضغوطة من المتصفح) → تتخزن مؤقتًا هنا بحالة «pending»
-- → الموظف يراجعها ويقبلها (تتنقل لمخزن المستندات وتتضاف لملف الحالة) أو يرفضها → الصورة بتتمسح من هنا فورًا.
-- ==========================================================================
create table if not exists public.inq_uploads(
  id          uuid primary key default gen_random_uuid(),
  case_id     text not null,
  kind        text not null,
  note        text,
  name        text,
  mime        text not null,
  data        text,
  size        int not null default 0,
  status      text not null default 'pending' check (status in ('pending','accepted','rejected')),
  created_at  timestamptz not null default now(),
  reviewed_by text,
  reviewed_at timestamptz,
  review_note text,
  stored_path text
);
create index if not exists inq_uploads_case_idx on public.inq_uploads(case_id, created_at desc);
create index if not exists inq_uploads_status_idx on public.inq_uploads(status, created_at desc);
alter table public.inq_uploads enable row level security;
revoke all on public.inq_uploads from public, anon, authenticated;

-- ===== عام: رفع من الأسرة (نفس التحقق: الرقم القومي + الكود + حد المحاولات) =====
create or replace function public.inq_upload(p_nid text, p_code text, p_kind text, p_note text, p_name text, p_mime text, p_data text)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare n text := _inq_nid(p_nid); cd text := _inq_code(p_code); h text; k text; fk text; r inq_cases; kind text; cnt int; id uuid;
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
  kind := left(coalesce(nullif(trim(p_kind),''),'مستند'), 40);
  if p_mime is null or p_mime not in ('image/jpeg','image/png','image/webp') then return jsonb_build_object('ok', false, 'error', 'type'); end if;
  if p_data is null or length(p_data) < 200 then return jsonb_build_object('ok', false, 'error', 'empty'); end if;
  if length(p_data) > 1100000 then return jsonb_build_object('ok', false, 'error', 'size'); end if;
  if p_data !~ '^[A-Za-z0-9+/]+=*$' then return jsonb_build_object('ok', false, 'error', 'format'); end if;
  select count(*) into cnt from inq_uploads where case_id = r.case_id and status = 'pending';
  if cnt >= 10 then return jsonb_build_object('ok', false, 'error', 'pending_limit'); end if;
  select count(*) into cnt from inq_uploads where case_id = r.case_id and created_at > now() - interval '1 day';
  if cnt >= 10 then return jsonb_build_object('ok', false, 'error', 'daily_limit'); end if;
  insert into inq_uploads(case_id, kind, note, name, mime, data, size)
    values (r.case_id, kind, left(coalesce(p_note,''), 300), left(coalesce(p_name,''), 80), p_mime, p_data, length(p_data))
    returning inq_uploads.id into id;
  return jsonb_build_object('ok', true, 'id', id);
end $$;
grant execute on function public.inq_upload(text,text,text,text,text,text,text) to anon, authenticated;

-- ===== عام: حالة طلبات الرفع بتاعة الأسرة (بدون الصور) =====
create or replace function public.inq_uploads_status(p_nid text, p_code text)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare n text := _inq_nid(p_nid); cd text := _inq_code(p_code); h text; k text; r inq_cases;
begin
  if length(n) <> 14 or length(cd) <> 8 then return jsonb_build_object('ok', false); end if;
  h := _inq_h(n); k := 'inq:' || substr(h, 1, 20);
  if public._attempt_locked(k) then return jsonb_build_object('ok', false, 'locked', true); end if;
  select * into r from inq_cases where nid_hash = h and code_hash = _inq_h(case_id || ':' || cd) limit 1;
  if not found then perform public._attempt_fail(k); return jsonb_build_object('ok', false); end if;
  return jsonb_build_object('ok', true, 'items', coalesce((select jsonb_agg(jsonb_build_object('kind', kind, 'status', status, 'at', created_at, 'note', case when status='rejected' then review_note else null end) order by created_at desc)
     from (select * from inq_uploads where case_id = r.case_id order by created_at desc limit 20) q), '[]'::jsonb));
end $$;
grant execute on function public.inq_uploads_status(text,text) to anon, authenticated;

-- ===== للموظفين =====
create or replace function public.inq_uploads_list(p_u text, p_p text, p_status text default 'pending')
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
begin
  perform _inq_staff(p_u, p_p);
  -- تنظيف: أي صورة معلّقة أقدم من 60 يوم بتتمسح (الطلب بيتحول مرفوض)
  update inq_uploads set data = null, status = 'rejected', review_note = 'انتهت مدة الانتظار', reviewed_at = now() where status = 'pending' and created_at < now() - interval '60 days';
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'case_id', case_id, 'kind', kind, 'note', note, 'name', name, 'mime', mime, 'size', size,
        'status', status, 'created_at', created_at, 'reviewed_by', reviewed_by, 'reviewed_at', reviewed_at, 'review_note', review_note) order by created_at desc)
      from (select * from inq_uploads where status = coalesce(nullif(p_status,''),'pending') order by created_at desc limit 200) q), '[]'::jsonb);
end $$;
grant execute on function public.inq_uploads_list(text,text,text) to anon, authenticated;

create or replace function public.inq_upload_get(p_u text, p_p text, p_id uuid)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare r inq_uploads;
begin
  perform _inq_staff(p_u, p_p);
  select * into r from inq_uploads where id = p_id;
  if not found then raise exception 'الطلب غير موجود'; end if;
  if r.data is null then raise exception 'الصورة اتمسحت بعد المراجعة'; end if;
  return jsonb_build_object('id', r.id, 'mime', r.mime, 'data', r.data);
end $$;
grant execute on function public.inq_upload_get(text,text,uuid) to anon, authenticated;

-- قبول أو رفض: الصورة بتتمسح من هنا في الحالتين (في القبول الموظف يكون نقلها لمخزن المستندات)
create or replace function public.inq_upload_review(p_u text, p_p text, p_id uuid, p_status text, p_note text, p_path text default null)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare u text; r inq_uploads;
begin
  u := _inq_staff(p_u, p_p);
  if p_status not in ('accepted','rejected') then raise exception 'حالة غير صحيحة'; end if;
  select * into r from inq_uploads where id = p_id for update;
  if not found then raise exception 'الطلب غير موجود'; end if;
  if r.status <> 'pending' then raise exception 'اتراجع الطلب ده قبل كده'; end if;
  update inq_uploads set status = p_status, data = null, reviewed_by = u, reviewed_at = now(), review_note = left(coalesce(p_note,''), 300), stored_path = left(coalesce(p_path,''), 300) where id = p_id;
  perform _audit(u, 'بوابة الاستعلام: مراجعة مستند ('||p_status||')', jsonb_build_object('case', r.case_id, 'kind', r.kind));
  return jsonb_build_object('ok', true);
end $$;
grant execute on function public.inq_upload_review(text,text,uuid,text,text,text) to anon, authenticated;
