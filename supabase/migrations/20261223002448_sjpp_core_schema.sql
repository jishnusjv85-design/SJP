create type user_role as enum ('user','admin');
create type registration_status as enum ('registered','profile_review','skill_matching','placement_support');
create table profiles(id uuid primary key references auth.users on delete cascade,email text unique,phone text,role user_role not null default 'user',created_at timestamptz default now(),updated_at timestamptz default now());
create unique index one_admin on profiles(role) where role='admin';
create function handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into profiles(id,email,phone) values(new.id,lower(new.email),new.phone);return new;end $$;
create trigger new_user after insert on auth.users for each row execute function handle_new_user();
create table registrations(
id uuid primary key default gen_random_uuid(),registration_id text unique not null default ('SJPP-'||to_char(now() at time zone 'Asia/Kolkata','YYYY')||'-'||upper(left(gen_random_uuid()::text,8))),
user_id uuid unique not null references auth.users on delete cascade,full_name text not null,email text unique not null check(email=lower(trim(email))),phone text unique not null check(phone ~ '^[+]91[6-9][0-9]{9}$'),
date_of_birth date not null check(date_of_birth <= ((now() at time zone 'Asia/Kolkata')::date-interval '18 years')),district text not null,qualification text not null,skills text not null,job_interests text not null,work_experience text not null,resume_path text,resume_name text,status registration_status not null default 'registered',status_updated_at timestamptz default now(),terms_accepted boolean not null check(terms_accepted),created_at timestamptz default now(),updated_at timestamptz default now());
create function guard_registration() returns trigger language plpgsql as $$begin new.registration_id=old.registration_id;new.updated_at=now();if new.status<>old.status then new.status_updated_at=now();end if;return new;end$$;
create trigger guard before update on registrations for each row execute function guard_registration();
create table login_attempts(id bigserial primary key,identifier text not null,succeeded boolean default false,created_at timestamptz default now());
create index attempt_lookup on login_attempts(identifier,created_at);
alter table profiles enable row level security;
alter table registrations enable row level security;
alter table login_attempts enable row level security;
revoke all on profiles,registrations,login_attempts from public,anon,authenticated;
grant select on profiles,registrations to authenticated;
grant all on profiles,registrations,login_attempts to service_role;
grant usage,select on sequence login_attempts_id_seq to service_role;
create function is_sjpp_admin() returns boolean language sql stable security definer set search_path=public as $$select exists(select from profiles where id=auth.uid() and role='admin')$$;
create policy profile_read on profiles for select to authenticated using(id=auth.uid() or is_sjpp_admin());
create policy registration_read on registrations for select to authenticated using(user_id=auth.uid() or is_sjpp_admin());
create function get_registration_status(p_registration_id text,p_email text) returns registration_status language sql security definer set search_path=public as $$select status from registrations where registration_id=upper(trim(p_registration_id)) and email=lower(trim(p_email))$$;
grant execute on function get_registration_status(text,text) to anon,authenticated;
create function reserve_attempt(k text,reg boolean) returns bigint language plpgsql security definer set search_path=public as $$
declare attempt bigint;
begin perform pg_advisory_xact_lock(hashtextextended(k,0));
if (select count(*) from login_attempts where identifier=k and not succeeded and created_at>now()-case when reg then interval '1 hour' else interval '15 minutes' end)>=(case when reg then 12 else 8 end) then return null; end if;
insert into login_attempts(identifier) values(k) returning id into attempt;return attempt;end$$;
revoke all on function reserve_attempt(text,boolean) from public,anon,authenticated;
grant execute on function reserve_attempt(text,boolean) to service_role;
