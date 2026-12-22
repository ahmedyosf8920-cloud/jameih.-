-- v84: مسح النسخ الاحتياطية السحابية (لمدير النظام فقط). إضافة فقط — ما بيغيّرش أي حاجة موجودة.
-- شغّله في Supabase SQL Editor بعد security_audit_backup.sql، وبعده:  notify pgrst, 'reload schema';
create or replace function public.backup_delete(p_u text, p_p text, p_id bigint)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare v_newest bigint;
begin
  if _staff_role(p_u,p_p) is distinct from 'مدير النظام' then raise exception 'هذه العملية متاحة لمدير النظام فقط'; end if;
  select id into v_newest from app_state_backups order by taken_at desc, id desc limit 1;
  if v_newest is null then raise exception 'مفيش نسخ احتياطية'; end if;
  if p_id=v_newest then raise exception 'ما ينفعش تمسح أحدث نسخة'; end if;
  delete from app_state_backups where id=p_id;
  if not found then raise exception 'النسخة غير موجودة'; end if;
  perform _audit(p_u,'مسح نسخة احتياطية',jsonb_build_object('backup_id',p_id));
  return jsonb_build_object('ok',true,'id',p_id);
end $$;
grant execute on function public.backup_delete(text,text,bigint) to anon, authenticated;
create or replace function public.backup_purge(p_u text, p_p text, p_keep int)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare n int;
begin
  if _staff_role(p_u,p_p) is distinct from 'مدير النظام' then raise exception 'هذه العملية متاحة لمدير النظام فقط'; end if;
  if coalesce(p_keep,0)<1 then raise exception 'لازم تبقي نسخة واحدة على الأقل'; end if;
  delete from app_state_backups where id not in (select id from app_state_backups order by taken_at desc, id desc limit p_keep);
  get diagnostics n = row_count;
  perform _audit(p_u,'مسح النسخ الاحتياطية القديمة',jsonb_build_object('kept',p_keep,'deleted',n));
  return jsonb_build_object('ok',true,'deleted',n);
end $$;
grant execute on function public.backup_purge(text,text,int) to anon, authenticated;
