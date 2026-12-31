-- Leave earlier registrations unchanged. Amounts are in INR paise.
alter table public.registrations
  add column fee_paise integer,
  add column fee_status text,
  add column fee_accepted_at timestamptz,
  add constraint valid_candidate_fee check (
    (fee_paise is null and fee_status is null and fee_accepted_at is null)
    or (fee_paise is not null and fee_paise=10000 and fee_accepted_at is not null
        and fee_status is not null and fee_status in ('due','paid','refunded'))
  );
