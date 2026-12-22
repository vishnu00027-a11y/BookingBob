-- Where the contact form keeps a copy of every enquiry (written by api/contact.ts).
-- The site's key can only add rows; reading them needs the Supabase dashboard.
create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  business text not null check (char_length(business) between 1 and 200),
  email text not null check (char_length(email) between 3 and 254),
  website text not null default '' check (char_length(website) <= 300),
  services text not null default '' check (char_length(services) <= 200),
  page text not null default '' check (char_length(page) <= 500),
  emailed boolean not null default false
);
alter table public.enquiries enable row level security;
revoke all on public.enquiries from anon, authenticated;
grant insert on public.enquiries to anon;
create policy "the site can add enquiries" on public.enquiries for insert to anon with check (true);
