create function admin_dashboard_stats() returns jsonb language plpgsql stable security definer set search_path=public as $$
begin if not is_sjpp_admin() then raise exception 'Denied';end if;
return jsonb_build_object('total',(select count(*) from registrations),'by_status',coalesce((select jsonb_object_agg(status,n) from(select status,count(*) n from registrations group by status)s),'{}'),'by_district',coalesce((select jsonb_object_agg(district,n) from(select district,count(*) n from registrations group by district)d),'{}'),'recent',(select jsonb_agg(r) from(select registration_id,status,created_at from registrations order by created_at desc limit 10)r));end$$;
revoke execute on function admin_dashboard_stats() from public,anon;
grant execute on function admin_dashboard_stats() to authenticated;
