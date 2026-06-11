-- Public CDN bucket for @3d-dice/dice-box-threejs textures + sounds.
-- Upload via: pnpm dice-assets:upload (requires SUPABASE_SERVICE_ROLE_KEY in .env)

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'game-assets',
  'game-assets',
  true,
  5242880,
  array[
    'audio/mpeg',
    'audio/mp3',
    'image/webp',
    'image/png',
    'image/jpeg'
  ]
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and policyname = 'game_assets_public_read'
  ) then
    create policy "game_assets_public_read"
      on storage.objects
      for select
      to public
      using (bucket_id = 'game-assets');
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and policyname = 'game_assets_authenticated_insert'
  ) then
    create policy "game_assets_authenticated_insert"
      on storage.objects
      for insert
      to authenticated
      with check (bucket_id = 'game-assets');
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and policyname = 'game_assets_authenticated_update'
  ) then
    create policy "game_assets_authenticated_update"
      on storage.objects
      for update
      to authenticated
      using (bucket_id = 'game-assets')
      with check (bucket_id = 'game-assets');
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and policyname = 'game_assets_authenticated_delete'
  ) then
    create policy "game_assets_authenticated_delete"
      on storage.objects
      for delete
      to authenticated
      using (bucket_id = 'game-assets');
  end if;
end $$;
