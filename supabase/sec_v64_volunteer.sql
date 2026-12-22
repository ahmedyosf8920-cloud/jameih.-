-- جمعية الخير للجميع | إصلاح أمني (v64): متابعة طلب المتطوع تتطلب «رقم الطلب» مع الرقم القومي
-- شغّله مرة واحدة في Supabase > SQL Editor (آمن لإعادة التنفيذ). لا يحذف أي جدول أو بيانات.
-- بعده شغّل:  notify pgrst, 'reload schema';
-- مهم: لا تعيد تشغيل volunteer_schema.sql أو vdocs_v33.sql بعد هذا الملف (فيهما النسخة القديمة غير الآمنة).
--
-- 1) من يعرف الرقم القومي فقط لم يعد يستطيع رؤية الطلب أو تعديله.
-- 2) أرقام الطلبات الجديدة أطول (8 حروف/أرقام عشوائية) — والقديمة تبقى صالحة.
-- 3) 5 محاولات خاطئة لنفس الرقم القومي خلال 15 دقيقة = إيقاف مؤقت.

create extension if not exists pgcrypto;

create table if not exists public.vol_track_fail(
  id bigserial primary key, nid text not null, ts timestamptz not null default now());
create index if not exists vol_track_fail_idx on public.vol_track_fail(nid, ts);
alter table public.vol_track_fail enable row level security;       -- بلا سياسات = لا وصول مباشر

-- يرجع id الطلب لو (الرقم القومي + رقم الطلب) صحيحين، وإلا null مع تسجيل المحاولة الخاطئة
create or replace function public._vol_find(p_nid text, p_code text)
returns uuid language plpgsql security definer set search_path=public, extensions as $$
declare v text := regexp_replace(coalesce(p_nid,''),'[^0-9]','','g'); c text := upper(trim(coalesce(p_code,''))); r uuid;
begin
  delete from vol_track_fail where ts < now() - interval '1 day';
  if length(v)<>14 then return null; end if;
  if (select count(*) from vol_track_fail where nid=v and ts > now() - interval '15 minutes') >= 5 then
    raise exception 'محاولات خاطئة كثيرة — حاول بعد 15 دقيقة';
  end if;
  select id into r from volunteer_applications where payload->>'national_id'=v and upper(code)=c order by created_at desc limit 1;
  if r is null then insert into vol_track_fail(nid) values (v); end if;
  return r;
end $$;
revoke all on function public._vol_find(text,text) from public, anon, authenticated;

create or replace function public.volunteer_track(p_nid text, p_code text)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare r volunteer_applications; i uuid;
begin
  i := _vol_find(p_nid,p_code);
  if i is null then return jsonb_build_object('found',false); end if;
  select * into r from volunteer_applications where id=i;
  return jsonb_build_object('found',true,'code',r.code,'status',r.status,'reply',r.reply,
    'created_at',r.created_at,'updated_at',r.updated_at,
    'payload',case when r.status='مطلوب تعديل' then r.payload
                   when r.status='مقبول' then (r.payload - 'id_front' - 'id_back')
                   else null end);
end $$;

create or replace function public.volunteer_resubmit(p_nid text, p_code text, p_payload jsonb)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare r volunteer_applications; i uuid; v text := regexp_replace(coalesce(p_nid,''),'[^0-9]','','g');
begin
  i := _vol_find(p_nid,p_code);
  if i is null then raise exception 'بيانات الطلب غير صحيحة (الرقم القومي أو رقم الطلب)'; end if;
  select * into r from volunteer_applications where id=i;
  if r.status<>'مطلوب تعديل' then raise exception 'لا يمكن تعديل الطلب إلا إذا طلبت الجمعية تعديله'; end if;
  if length(p_payload::text) > 20000 then raise exception 'حجم البيانات كبير'; end if;
  update volunteer_applications set payload=jsonb_set(p_payload,'{national_id}',to_jsonb(v)),status='تحت المراجعة',updated_at=now() where id=r.id;
  return jsonb_build_object('ok',true,'code',r.code);
end $$;

-- النسخ القديمة (بالرقم القومي فقط) تبقى موجودة لكنها لا تُرجع شيئًا حساسًا ولا تعدّل شيئًا
create or replace function public.volunteer_track(p_nid text)
returns jsonb language sql security definer set search_path=public as $$
  select jsonb_build_object('found',false,'needs_code',true);
$$;
create or replace function public.volunteer_resubmit(p_nid text, p_payload jsonb)
returns jsonb language plpgsql security definer set search_path=public as $$
begin raise exception 'يلزم رقم الطلب مع الرقم القومي — حدّث الصفحة وأعد المحاولة'; end $$;

-- أرقام طلبات جديدة أصعب في التخمين
create or replace function public.volunteer_submit(p_payload jsonb)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare v_code text; v_nid text; v_rand text := ''; k int; abc text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
begin
  v_nid := regexp_replace(coalesce(p_payload->>'national_id',''),'[^0-9]','','g');
  if length(v_nid)<>14 then raise exception 'الرقم القومي يجب أن يتكون من 14 رقمًا'; end if;
  if coalesce(trim(p_payload->>'name'),'')='' or coalesce(trim(p_payload->>'phone'),'')='' then
    raise exception 'الاسم ورقم المحمول مطلوبان';
  end if;
  if length(p_payload::text) > 20000 then raise exception 'حجم البيانات كبير'; end if;
  if exists(select 1 from volunteer_applications where payload->>'national_id'=v_nid and status<>'مرفوض') then
    raise exception 'يوجد طلب مسجل بنفس الرقم القومي. تابع حالته من تبويب «متابعة طلب سابق» (برقم الطلب الذي ظهر لك عند التسجيل).';
  end if;
  for k in 1..8 loop v_rand := v_rand || substr(abc, 1 + (get_byte(gen_random_bytes(1),0) % 32), 1); end loop;
  v_code := 'VOL-' || to_char(now(),'YY') || '-' || v_rand;
  insert into volunteer_applications(code,payload) values (v_code, jsonb_set(p_payload,'{national_id}',to_jsonb(v_nid)));
  return jsonb_build_object('code',v_code);
end $$;

grant execute on function public.volunteer_track(text,text) to anon,authenticated;
grant execute on function public.volunteer_resubmit(text,text,jsonb) to anon,authenticated;
grant execute on function public.volunteer_track(text) to anon,authenticated;
grant execute on function public.volunteer_resubmit(text,jsonb) to anon,authenticated;
grant execute on function public.volunteer_submit(jsonb) to anon,authenticated;
