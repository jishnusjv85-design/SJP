insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('resumes','resumes',false,2097152,array['application/pdf']);
create policy resume_insert on storage.objects for insert to anon,authenticated with check(bucket_id='resumes' and lower(storage.extension(name))='pdf');
create policy resume_read on storage.objects for select to authenticated using(bucket_id='resumes' and public.is_sjpp_admin());
create policy resume_delete on storage.objects for delete to authenticated using(bucket_id='resumes' and public.is_sjpp_admin());
