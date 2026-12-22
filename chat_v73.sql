-- =====================================================================
-- v73 — «مجتمع الخير للجميع»: شات داخلي للموظفين والمتطوعين
-- إضافة فقط: لا يحذف ولا يعدّل أي جدول/دالة موجودة.
-- يعتمد على: staff_users و _staff_role و _audit (موجودين من security_audit_backup.sql).
-- التحقق يتم بنفس يوزر/باسورد الدخول للبرنامج؛ كل الصلاحيات تُفرض هنا في الخادم.
-- بعد التشغيل:  notify pgrst, 'reload schema';
-- =====================================================================
create table if not exists public.chat_settings(
  id int primary key default 1 check (id=1),
  name text not null default 'مجتمع الخير للجميع',
  rules text not null default 'يُرجى الالتزام بآداب الحوار المهني. أي سلوك مسيء أو غير لائق قد يعرّض حسابك للإيقاف لضمان بيئة آمنة للجميع.',
  locked boolean not null default false,
  rev bigint not null default 0);
insert into public.chat_settings(id) values (1) on conflict (id) do nothing;

create table if not exists public.chat_messages(
  id bigserial primary key,
  username text not null,
  display_name text not null,
  role text,
  kind text not null default 'msg' check (kind in ('msg','system')),
  body text not null check (char_length(body) between 1 and 1000),
  reply_to bigint references public.chat_messages(id) on delete set null,
  pinned boolean not null default false,
  deleted boolean not null default false,
  deleted_by text,
  created_at timestamptz not null default now());
create index if not exists chat_messages_created on public.chat_messages(id desc);

create table if not exists public.chat_status(
  username text primary key,
  state text not null default 'active' check (state in ('active','muted','suspended','blocked','kicked')),
  until_at timestamptz,
  reason text,
  by_user text,
  at timestamptz not null default now());

alter table public.chat_settings enable row level security;
alter table public.chat_messages enable row level security;
alter table public.chat_status enable row level security;
revoke all on public.chat_settings, public.chat_messages, public.chat_status from anon, authenticated;
revoke all on sequence public.chat_messages_id_seq from anon, authenticated;

-- الحالة الفعلية للمستخدم (تنتهي المؤقتة تلقائيًا)
create or replace function public._chat_state(p_user text)
returns record language sql security definer set search_path=public as $$
  select case when s.state in ('muted','suspended') and s.until_at is not null and s.until_at<=now() then 'active'
              else coalesce(s.state,'active') end as state,
         case when s.state in ('muted','suspended') and s.until_at is not null and s.until_at<=now() then null else s.until_at end as until_at,
         s.reason
    from (select 1) d left join chat_status s on s.username=p_user;
$$;
revoke all on function public._chat_state(text) from public, anon, authenticated;

create or replace function public._chat_who(p_u text, p_p text)
returns record language plpgsql security definer set search_path=public, extensions as $$
declare r text; n text; u text;
begin
  r := _staff_role(p_u,p_p);
  if r is null then raise exception 'غير مصرح. سجّل الدخول من جديد.'; end if;
  u := trim(p_u);
  select name into n from staff_users where username=u limit 1;
  return (u, coalesce(n,u), r);
end $$;
revoke all on function public._chat_who(text,text) from public, anon, authenticated;

-- بياناتي + إعدادات الشات
create or replace function public.chat_me(p_u text, p_p text)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare w record; st record; cs chat_settings;
begin
  select * into w from _chat_who(p_u,p_p) as t(u text, n text, r text);
  select * into st from _chat_state(w.u) as t(state text, until_at timestamptz, reason text);
  select * into cs from chat_settings where id=1;
  return jsonb_build_object('username',w.u,'name',w.n,'role',w.r,'admin',w.r='مدير النظام',
    'state',st.state,'until',st.until_at,'reason',st.reason,
    'locked',cs.locked,'title',cs.name,'rules',cs.rules,'rev',cs.rev,'now',now());
end $$;
grant execute on function public.chat_me(text,text) to anon, authenticated;

-- قراءة الرسائل: p_after = آخر رقم رسالة عند العميل، p_rev = آخر نسخة تعديلات (حذف/تثبيت/حالة)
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
             (select jsonb_build_object('id',q.id,'name',q.display_name,'body',case when q.deleted then '' else left(q.body,120) end,'deleted',q.deleted) from chat_messages q where q.id=m.reply_to) as quote
        from chat_messages m order by m.id desc limit 120) x;
  else
    select coalesce(jsonb_agg(x order by x.id),'[]'::jsonb) into res from (
      select m.id,m.username,m.display_name,m.role,m.kind,
             case when m.deleted then '' else m.body end as body,
             m.reply_to,m.pinned,m.deleted,m.created_at,
             (select jsonb_build_object('id',q.id,'name',q.display_name,'body',case when q.deleted then '' else left(q.body,120) end,'deleted',q.deleted) from chat_messages q where q.id=m.reply_to) as quote
        from chat_messages m where m.id>p_after order by m.id limit 200) x;
  end if;
  return jsonb_build_object('state',st.state,'until',st.until_at,'reason',st.reason,'rev',cs.rev,'locked',cs.locked,'msgs',res,'full',is_full,'now',now());
end $$;
grant execute on function public.chat_list(text,text,bigint,bigint) to anon, authenticated;

-- إرسال رسالة
create or replace function public.chat_send(p_u text, p_p text, p_body text, p_reply bigint default null)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare w record; st record; cs chat_settings; b text; n int; v bigint;
begin
  select * into w from _chat_who(p_u,p_p) as t(u text, n text, r text);
  select * into st from _chat_state(w.u) as t(state text, until_at timestamptz, reason text);
  select * into cs from chat_settings where id=1;
  if st.state<>'active' then raise exception 'لا يمكنك الكتابة الآن (%).', case st.state when 'muted' then 'مكتوم' when 'suspended' then 'موقوف مؤقتًا' when 'blocked' then 'محظور' else 'تم إخراجك' end; end if;
  if cs.locked and w.r<>'مدير النظام' then raise exception 'الشات مقفول مؤقتًا من الإدارة.'; end if;
  b := btrim(coalesce(p_body,''));
  if b='' then raise exception 'اكتب رسالة أولًا.'; end if;
  if char_length(b)>1000 then raise exception 'الرسالة طويلة (الحد 1000 حرف).'; end if;
  select count(*) into n from chat_messages where username=w.u and kind='msg' and created_at>now()-interval '10 seconds';
  if n>=5 then raise exception 'إرسال سريع جدًا — انتظر قليلًا.'; end if;
  if p_reply is not null and not exists(select 1 from chat_messages where id=p_reply) then p_reply:=null; end if;
  insert into chat_messages(username,display_name,role,body,reply_to) values (w.u,w.n,w.r,b,p_reply) returning id into v;
  return jsonb_build_object('ok',true,'id',v);
end $$;
grant execute on function public.chat_send(text,text,text,bigint) to anon, authenticated;

-- حذف رسالة (الإدارة أي رسالة، والمستخدم رسالته فقط)
create or replace function public.chat_delete(p_u text, p_p text, p_id bigint)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare w record; m chat_messages;
begin
  select * into w from _chat_who(p_u,p_p) as t(u text, n text, r text);
  select * into m from chat_messages where id=p_id;
  if m.id is null then raise exception 'الرسالة غير موجودة'; end if;
  if w.r<>'مدير النظام' and m.username<>w.u then raise exception 'لا يمكنك حذف رسالة غيرك.'; end if;
  update chat_messages set deleted=true, deleted_by=w.u, pinned=false where id=p_id;
  update chat_settings set rev=rev+1 where id=1;
  if w.r='مدير النظام' and m.username<>w.u then perform _audit(w.u,'شات: حذف رسالة',jsonb_build_object('id',p_id,'من',m.username)); end if;
  return jsonb_build_object('ok',true);
end $$;
grant execute on function public.chat_delete(text,text,bigint) to anon, authenticated;

-- تثبيت/إلغاء تثبيت (إدارة)
create or replace function public.chat_pin(p_u text, p_p text, p_id bigint, p_on boolean)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare w record;
begin
  select * into w from _chat_who(p_u,p_p) as t(u text, n text, r text);
  if w.r<>'مدير النظام' then raise exception 'هذه العملية متاحة للإدارة فقط'; end if;
  update chat_messages set pinned=false where p_on and pinned;
  update chat_messages set pinned=p_on where id=p_id and not deleted;
  update chat_settings set rev=rev+1 where id=1;
  return jsonb_build_object('ok',true);
end $$;
grant execute on function public.chat_pin(text,text,bigint,boolean) to anon, authenticated;

-- قفل/فتح الشات (إدارة فقط تكتب)
create or replace function public.chat_lock(p_u text, p_p text, p_on boolean)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare w record;
begin
  select * into w from _chat_who(p_u,p_p) as t(u text, n text, r text);
  if w.r<>'مدير النظام' then raise exception 'هذه العملية متاحة للإدارة فقط'; end if;
  update chat_settings set locked=p_on, rev=rev+1 where id=1;
  insert into chat_messages(username,display_name,role,kind,body) values (w.u,w.n,w.r,'system',case when p_on then 'قامت الإدارة بقفل الشات مؤقتًا' else 'تم فتح الشات' end);
  perform _audit(w.u,'شات: '||case when p_on then 'قفل' else 'فتح' end,null);
  return jsonb_build_object('ok',true);
end $$;
grant execute on function public.chat_lock(text,text,boolean) to anon, authenticated;

-- تعديل عنوان وقواعد الشات (إدارة)
create or replace function public.chat_settings_save(p_u text, p_p text, p_name text, p_rules text)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare w record;
begin
  select * into w from _chat_who(p_u,p_p) as t(u text, n text, r text);
  if w.r<>'مدير النظام' then raise exception 'هذه العملية متاحة للإدارة فقط'; end if;
  update chat_settings set name=left(coalesce(nullif(btrim(p_name),''),name),60), rules=left(coalesce(nullif(btrim(p_rules),''),rules),400), rev=rev+1 where id=1;
  return jsonb_build_object('ok',true);
end $$;
grant execute on function public.chat_settings_save(text,text,text,text) to anon, authenticated;

-- إجراءات الإدارة على عضو: mute | suspend | block | kick | restore
create or replace function public.chat_admin(p_u text, p_p text, p_action text, p_target text, p_minutes int default 0, p_reason text default null)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare w record; t record; ns text; un timestamptz; label text;
begin
  select * into w from _chat_who(p_u,p_p) as t2(u text, n text, r text);
  if w.r<>'مدير النظام' then raise exception 'هذه العملية متاحة للإدارة فقط'; end if;
  select username,name,role into t from staff_users where username=trim(p_target) limit 1;
  if t.username is null then raise exception 'المستخدم غير موجود'; end if;
  if t.username=w.u then raise exception 'لا يمكنك تنفيذ ذلك على نفسك.'; end if;
  if t.role='مدير النظام' then raise exception 'لا يمكن تطبيق ذلك على مدير نظام.'; end if;
  if p_action not in ('mute','suspend','block','kick','restore') then raise exception 'إجراء غير معروف'; end if;
  if p_action in ('mute','suspend') then
    if coalesce(p_minutes,0)<0 or coalesce(p_minutes,0)>525600 then raise exception 'مدة غير صالحة'; end if;
    un := case when coalesce(p_minutes,0)=0 then null else now()+make_interval(mins=>p_minutes) end;
  end if;
  ns := case p_action when 'mute' then 'muted' when 'suspend' then 'suspended' when 'block' then 'blocked' when 'kick' then 'kicked' else 'active' end;
  insert into chat_status(username,state,until_at,reason,by_user,at) values (t.username,ns,un,left(p_reason,200),w.u,now())
  on conflict (username) do update set state=excluded.state, until_at=excluded.until_at, reason=excluded.reason, by_user=excluded.by_user, at=now();
  label := case p_action when 'mute' then 'كتم' when 'suspend' then 'إيقاف مؤقت' when 'block' then 'حظر' when 'kick' then 'طرد' else 'إعادة' end;
  if p_action in ('kick','block') then
    insert into chat_messages(username,display_name,role,kind,body) values (w.u,w.n,w.r,'system',case p_action when 'kick' then 'تم إخراج '||t.name||' من المجتمع' else 'تم حظر '||t.name end);
  end if;
  update chat_settings set rev=rev+1 where id=1;
  perform _audit(w.u,'شات: '||label,jsonb_build_object('المستخدم',t.username,'دقائق',p_minutes,'السبب',p_reason));
  return jsonb_build_object('ok',true,'state',ns,'until',un);
end $$;
grant execute on function public.chat_admin(text,text,text,text,int,text) to anon, authenticated;

-- قائمة الأعضاء وحالاتهم (إدارة)
create or replace function public.chat_members(p_u text, p_p text)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare w record;
begin
  select * into w from _chat_who(p_u,p_p) as t(u text, n text, r text);
  if w.r<>'مدير النظام' then raise exception 'هذه العملية متاحة للإدارة فقط'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('username',u.username,'name',u.name,'role',u.role,'active',u.active,
      'state',case when s.state in ('muted','suspended') and s.until_at is not null and s.until_at<=now() then 'active' else coalesce(s.state,'active') end,
      'until',s.until_at,'reason',s.reason,
      'msgs',(select count(*) from chat_messages m where m.username=u.username and m.kind='msg' and not m.deleted)) order by u.name)
     from staff_users u left join chat_status s on s.username=u.username where u.active),'[]'::jsonb);
end $$;
grant execute on function public.chat_members(text,text) to anon, authenticated;
