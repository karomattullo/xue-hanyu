alter table public.culture_articles
  add column if not exists image_path text;

comment on column public.culture_articles.image_path is
  'Optional image cover stored in the images bucket under culture/.';
