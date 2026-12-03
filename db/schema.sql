-- TrendKhabar schema. Safe to run repeatedly.

create table if not exists categories (
  id serial primary key,
  slug text not null unique,
  name_en text not null,
  name_hi text not null,
  sort_order int not null default 0,
  show_in_nav boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists articles (
  id serial primary key,
  slug text not null unique,
  lang text not null check (lang in ('hi', 'en')),
  title text not null,
  summary text not null default '',
  content text not null default '',
  image_key text,
  image_caption text not null default '',
  video_url text not null default '',
  category_id int references categories(id) on delete set null,
  author_name text not null default 'TrendKhabar Desk',
  tags text[] not null default '{}',
  is_breaking boolean not null default false,
  is_featured boolean not null default false,
  is_trending boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  views int not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists articles_lang_pub_idx on articles (lang, status, published_at desc);
create index if not exists articles_category_idx on articles (category_id, published_at desc);

insert into categories (slug, name_en, name_hi, sort_order) values
  ('india', 'India', 'देश', 1),
  ('world', 'World', 'विदेश', 2),
  ('politics', 'Politics', 'राजनीति', 3),
  ('business', 'Business', 'बिज़नेस', 4),
  ('sports', 'Sports', 'खेल', 5),
  ('entertainment', 'Entertainment', 'मनोरंजन', 6),
  ('technology', 'Technology', 'टेक', 7),
  ('lifestyle', 'Lifestyle', 'लाइफस्टाइल', 8),
  ('viral', 'Viral', 'वायरल', 9)
on conflict (slug) do nothing;

-- SEO fields (RankMath-style analysis is computed in the editor and stored as seo_score)
alter table articles add column if not exists focus_keyword text not null default '';
alter table articles add column if not exists seo_title text not null default '';
alter table articles add column if not exists meta_description text not null default '';
alter table articles add column if not exists seo_score int not null default 0;
alter table articles add column if not exists noindex boolean not null default false;

-- Site-wide settings edited from the admin SEO page
create table if not exists site_settings (
  key text primary key,
  value text not null default ''
);

insert into site_settings (key, value) values
  ('site_title_hi', 'TrendKhabar – ताज़ा ख़बरें, ट्रेंडिंग न्यूज़ हिंदी में'),
  ('site_title_en', 'TrendKhabar – Latest & Trending News in English'),
  ('site_description_hi', 'TrendKhabar.com पर पढ़ें देश, विदेश, राजनीति, खेल, मनोरंजन और बिज़नेस की ताज़ा और ट्रेंडिंग ख़बरें।'),
  ('site_description_en', 'Read the latest trending news from India and the world on TrendKhabar.com – politics, sports, business, entertainment and tech.'),
  ('google_site_verification', ''),
  ('bing_site_verification', ''),
  ('ga_measurement_id', ''),
  ('facebook_url', ''),
  ('x_url', ''),
  ('youtube_url', ''),
  ('instagram_url', '')
on conflict (key) do nothing;
