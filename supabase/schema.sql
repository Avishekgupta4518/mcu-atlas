create table if not exists public.title_reviews (
  id uuid primary key default gen_random_uuid(),
  title_id text not null check (char_length(title_id) between 1 and 100),
  rating smallint not null check (rating between 1 and 5),
  review text not null check (char_length(btrim(review)) between 8 and 1000),
  display_name text not null default 'Anonymous'
    check (char_length(btrim(display_name)) between 1 and 40),
  created_at timestamptz not null default now()
);

create index if not exists title_reviews_title_date_idx
  on public.title_reviews (title_id, created_at desc);

alter table public.title_reviews enable row level security;

drop policy if exists "Anyone can read title reviews" on public.title_reviews;
create policy "Anyone can read title reviews"
  on public.title_reviews for select to anon
  using (true);

drop policy if exists "Anyone can submit valid title reviews" on public.title_reviews;
create policy "Anyone can submit valid title reviews"
  on public.title_reviews for insert to anon
  with check (
    char_length(btrim(title_id)) between 1 and 100
    and rating between 1 and 5
    and char_length(btrim(review)) between 8 and 1000
    and char_length(btrim(display_name)) between 1 and 40
  );

grant usage on schema public to anon;
grant select (id, title_id, rating, review, display_name, created_at)
  on public.title_reviews to anon;
grant insert (title_id, rating, review, display_name)
  on public.title_reviews to anon;

create or replace function public.get_title_review_summary(p_title_id text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $function$
  select jsonb_build_object(
    'total', count(*)::integer,
    'average', coalesce(round(avg(rating)::numeric, 1), 0),
    'reviews', coalesce(
      (
        select jsonb_agg(
          jsonb_build_object(
            'id', recent.id,
            'rating', recent.rating,
            'review', recent.review,
            'display_name', recent.display_name,
            'created_at', recent.created_at
          )
          order by recent.created_at desc
        )
        from (
          select id, rating, review, display_name, created_at
          from public.title_reviews
          where title_id = p_title_id
          order by created_at desc
          limit 20
        ) as recent
      ),
      '[]'::jsonb
    )
  )
  from public.title_reviews
  where title_id = p_title_id;
$function$;

grant execute on function public.get_title_review_summary(text) to anon;

notify pgrst, 'reload schema';
