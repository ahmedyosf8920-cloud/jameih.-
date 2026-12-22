-- =====================================================================
-- v75 — شات «مجتمع الخير للجميع»: رسائل صوتية (حتى 60 ثانية) + صور + فيديو، وحفظ 30 يوم
-- يعتمد على chat_v73.sql. إضافة أعمدة فقط + استبدال chat_list/chat_send (نفس السلوك + الوسائط).
-- بعد التشغيل:  notify pgrst, 'reload schema';
-- مهم: انشر دالة doc-access المحدّثة (supabase/functions/doc-access/index.ts) لرفع/حذف ملفات الشات:
--   supabase functions deploy doc-access --no-verify-jwt
-- =====================================================================
alter table public.chat_settings add column if not exists media_days int not null default 30;
alter table public.chat_messages
  add column if not exists media_kind text check (media_kind in ('audio','image','video')),
  add column if not exists media_path text,
  add column if not exists media_secs int,
  add column if not exists media_size bigint,
  add column if not exists media_purged boolean not null default false;

-- إرسال رسالة (نص و/أو وسائط).  p_media = {"kind":"audio|image|video","path":"chat/<user>/<ts>.ext","secs":12,"size":123456}
drop function if exists public.chat_send(text,text,text,bigint);
create or replace function public.chat_send(p_u text, p_p text, p_body text, p_reply bigint default null, p_media jsonb default null)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare w record; st record; cs chat_settings; b text; n int; v bigint;
  mk text; mp text; ms int; msz bigint;
begin
  select * into w from _chat_who(p_u,p_p) as t(u text, n text, r text);
  select * into st from _chat_state(w.u) as t(state text, until_at timestamptz, reason text);
  select * into cs from chat_settings where id=1;
  if st.state<>'active' then raise exception 'لا يمكنك الكتابة الآن (%).', case st.state when 'muted' then 'مكتوم' when 'suspended' then 'موقوف مؤقتًا' when 'blocked' then 'محظور' else 'مطرود' end; end if;
  if cs.locked and w.r<>'مدير النظام' then raise exception 'الشات مقفول مؤقتًا من الإدارة.'; end if;
  b := btrim(coalesce(p_body,''));
  if char_length(b)>1000 then raise exception 'الرسالة طويلة (الحد 1000 حرف).'; end if;
  if p_media is not null and jsonb_typeof(p_media)='object' then
    mk := p_media->>'kind'; mp := p_media->>'path'; ms := nullif(p_media->>'secs','')::int; msz := nullif(p_media->>'size','')::bigint;
    if mk not in ('audio','image','video') then raise exception 'نوع ملف غير مدعوم'; end if;
    if mp is null or mp !~ '^chat/[A-Za-z0-9_.-]+/[0-9]{10,16}\.[a-z0-9]{2,5}$' or split_part(mp,'/',2)<>w.u then raise exception 'مسار الملف غير صالح'; end if;
    if mk='audio' and (coalesce(ms,0)<1 or ms>61) then raise exception 'التسجيل الصوتي حده الأقصى 60 ثانية.'; end if;
    if coalesce(msz,0)>15728640 then raise exception 'الملف أكبر من 15 ميجابايت.'; end if;
    if b='' then b := case mk when 'audio' then '🎤 رسالة صوتية' when 'image' then '📷 صورة' else '🎬 فيديو' end; end if;
  else
    mk := null; mp := null; ms := null; msz := null;
    if b='' then raise exception 'اكتب رسالة أولًا.'; end if;
  end if;
  select count(*) into n from chat_messages where username=w.u and kind='msg' and created_at>now()-interval '10 seconds';
  if n>=5 then raise exception 'إرسال سريع جدًا — انتظر قليلًا.'; end if;
  if p_reply is not null and not exists(select 1 from chat_messages where id=p_reply) then p_reply:=null; end if;
  insert into chat_messages(username,display_name,role,body,reply_to,media_kind,media_path,media_secs,media_size)
    values (w.u,w.n,w.r,b,p_reply,mk,mp,ms,msz) returning id into v;
  return jsonb_build_object('ok',true,'id',v);
end $$;
grant execute on function public.chat_send(text,text,text,bigint,jsonb) to anon, authenticated;

-- قراءة الرسائل (مع الوسائط؛ الملف يُخفى بعد مدة الحفظ أو عند الحذف)
create or replace function public.chat_list(p_u text, p_p text, p_after bigint default 0, p_rev bigint default -1)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare w record; st record; cs chat_settings; is_full boolean; res jsonb;
begin
  select * into w from _chat_who(p_u,p_p) as t(u text, n text, r text);
  select * into st from _chat_state(w.u) as t(state text, until_at timestamptz, reason text);
  select * into cs from chat_settings where id=1;
  if st.state in ('suspended','blocked','kicked') then
    return jsonb_build_object('state',st.state,'until',st.until_at,'reason',st.reason,'rev',cs.rev,'locked',cs.locked,'msgs','[]'::jsonb,'full',true,'now',now());
  end if;
  is_full := (p_rev is distinct from cs.rev) or coalesce(p_after,0)=0;
  if is_full then
    select coalesce(jsonb_agg(x order by x.id),'[]'::jsonb) into res from (
      select m.id,m.username,m.display_name,m.role,m.kind,
             case when m.deleted then '' else m.body end as body,
             m.reply_to,m.pinned,m.deleted,m.created_at,
             case when m.deleted then null else m.media_kind end as media_kind,
             case when m.deleted or m.media_purged or m.created_at<now()-make_interval(days=>cs.media_days) then null else m.media_path end as media_path,
             m.media_secs,
             (m.media_kind is not null and not m.deleted and (m.media_purged or m.created_at<now()-make_interval(days=>cs.media_days))) as media_expired,
             (select jsonb_build_object('id',q.id,'name',q.display_name,'body',case when q.deleted then '' else left(q.body,120) end,'deleted',q.deleted) from chat_messages q where q.id=m.reply_to) as quote
        from chat_messages m order by m.id desc limit 120) x;
  else
    select coalesce(jsonb_agg(x order by x.id),'[]'::jsonb) into res from (
      select m.id,m.username,m.display_name,m.role,m.kind,
             case when m.deleted then '' else m.body end as body,
             m.reply_to,m.pinned,m.deleted,m.created_at,
             case when m.deleted then null else m.media_kind end as media_kind,
             case when m.deleted or m.media_purged or m.created_at<now()-make_interval(days=>cs.media_days) then null else m.media_path end as media_path,
             m.media_secs,
             (m.media_kind is not null and not m.deleted and (m.media_purged or m.created_at<now()-make_interval(days=>cs.media_days))) as media_expired,
             (select jsonb_build_object('id',q.id,'name',q.display_name,'body',case when q.deleted then '' else left(q.body,120) end,'deleted',q.deleted) from chat_messages q where q.id=m.reply_to) as quote
        from chat_messages m where m.id>p_after order by m.id limit 200) x;
  end if;
  return jsonb_build_object('state',st.state,'until',st.until_at,'reason',st.reason,'rev',cs.rev,'locked',cs.locked,'msgs',res,'full',is_full,'now',now());
end $$;
grant execute on function public.chat_list(text,text,bigint,bigint) to anon, authenticated;

-- (إدارة) الملفات المنتهية أو المحذوفة التي يجب مسحها من المخزن
create or replace function public.chat_media_expired(p_u text, p_p text)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare w record; d int;
begin
  select * into w from _chat_who(p_u,p_p) as t(u text, n text, r text);
  if w.r<>'مدير النظام' then raise exception 'هذه العملية متاحة للإدارة فقط'; end if;
  select media_days into d from chat_settings where id=1;
  return coalesce((select jsonb_agg(jsonb_build_object('id',id,'path',media_path)) from (
      select id,media_path from chat_messages
       where media_path is not null and not media_purged and (deleted or created_at<now()-make_interval(days=>d))
       order by id limit 100) z),'[]'::jsonb);
end $$;
grant execute on function public.chat_media_expired(text,text) to anon, authenticated;

-- (إدارة) تأكيد أن الملفات اتمسحت من المخزن
create or replace function public.chat_media_purged(p_u text, p_p text, p_ids bigint[])
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare w record; n int;
begin
  select * into w from _chat_who(p_u,p_p) as t(u text, n text, r text);
  if w.r<>'مدير النظام' then raise exception 'هذه العملية متاحة للإدارة فقط'; end if;
  update chat_messages set media_purged=true, media_path=null where id=any(p_ids) and media_path is not null;
  get diagnostics n = row_count;
  update chat_settings set rev=rev+1 where id=1;
  return jsonb_build_object('ok',true,'n',n);
end $$;
grant execute on function public.chat_media_purged(text,text,bigint[]) to anon, authenticated;
