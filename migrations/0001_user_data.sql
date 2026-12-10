-- Per-user IconVault data: favorites + personal collections.
-- snake_case, user_id TEXT (the preview/dev user id is the string 'dev-user').
-- Every query must be scoped by the authenticated user_id server-side.

create table if not exists user_favorites (
  user_id text not null,
  icon_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, icon_id)
);

create table if not exists user_collections (
  user_id text not null,
  slug text not null,
  name text not null,
  description text not null default '',
  created_at timestamptz not null default now(),
  primary key (user_id, slug)
);

create table if not exists user_collection_items (
  user_id text not null,
  slug text not null,
  icon_id text not null,
  position integer not null default 0,
  primary key (user_id, slug, icon_id),
  foreign key (user_id, slug) references user_collections (user_id, slug) on delete cascade
);

create index if not exists user_collection_items_order
  on user_collection_items (user_id, slug, position);
