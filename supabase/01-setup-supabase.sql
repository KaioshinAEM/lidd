-- ============================================================
-- LIDD ALUMNI — SETUP SUPABASE COMPLET
-- À exécuter dans : Dashboard Supabase > SQL Editor > New query
-- ============================================================

-- ============================================================
-- 1. TABLE PROFILES
-- Étend auth.users (géré par Supabase Auth) avec les infos alumni.
-- Un profil est créé automatiquement à l'inscription via un trigger.
-- ============================================================

create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  nom text not null,
  prenom text not null,
  email text not null,
  photo_url text,
  promotion integer,              -- année de sortie, ex: 2019
  serie text,                     -- 'A', 'C', 'D'
  ville_actuelle text,
  profession text,
  bio text,
  contact_email_public text,      -- email affiché publiquement si différent
  contact_whatsapp text,          -- numéro WhatsApp optionnel
  linkedin_url text,

  -- Toggles de visibilité (tout à true par défaut = tout public)
  show_ville boolean default true,
  show_profession boolean default true,
  show_bio boolean default true,
  show_contact_email boolean default true,
  show_whatsapp boolean default true,
  show_linkedin boolean default true,

  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

comment on table public.profiles is 'Profils des anciens élèves du LIDD, liés 1-1 à auth.users';

-- ============================================================
-- 2. TABLE TEMOIGNAGES
-- ============================================================

create table public.temoignages (
  id uuid default gen_random_uuid() primary key,
  profile_id uuid references public.profiles(id) on delete cascade not null,
  titre text not null,
  contenu text not null,
  approuve boolean default false,   -- modération avant publication publique
  created_at timestamp with time zone default now()
);

comment on table public.temoignages is 'Témoignages publiés par les anciens élèves, modérés avant affichage';

-- ============================================================
-- 3. TABLE EVENEMENTS
-- Gérée par l'administration (pas de self-service ici)
-- ============================================================

create table public.evenements (
  id uuid default gen_random_uuid() primary key,
  titre text not null,
  description text,
  date_evenement date not null,
  lieu text,
  image_url text,
  lien_externe text,               -- lien vers formulaire d'inscription externe si besoin
  created_at timestamp with time zone default now()
);

comment on table public.evenements is 'Événements de la communauté alumni : retrouvailles, rencontres, etc.';

-- ============================================================
-- 4. TRIGGER : création automatique du profil à l'inscription
-- ============================================================

create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, nom, prenom, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nom', ''),
    coalesce(new.raw_user_meta_data->>'prenom', ''),
    new.email
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- 5. TRIGGER : mise à jour automatique de updated_at
-- ============================================================

create function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger on_profile_updated
  before update on public.profiles
  for each row execute procedure public.handle_updated_at();

-- ============================================================
-- 6. ROW LEVEL SECURITY (RLS)
-- Règle générale : lecture publique de tout, écriture réservée au propriétaire.
-- ============================================================

alter table public.profiles enable row level security;
alter table public.temoignages enable row level security;
alter table public.evenements enable row level security;

-- --- PROFILES ---

-- Tout le monde peut lire tous les profils (annuaire public)
create policy "Profils visibles par tous"
  on public.profiles for select
  using (true);

-- Un utilisateur ne peut modifier que son propre profil
create policy "Modification de son propre profil uniquement"
  on public.profiles for update
  using (auth.uid() = id);

-- --- TEMOIGNAGES ---

-- Tout le monde peut lire les témoignages approuvés
create policy "Témoignages approuvés visibles par tous"
  on public.temoignages for select
  using (approuve = true);

-- Un utilisateur connecté peut voir ses propres témoignages (même non approuvés)
create policy "Voir ses propres témoignages"
  on public.temoignages for select
  using (auth.uid() = profile_id);

-- Un utilisateur connecté peut créer un témoignage pour lui-même
create policy "Créer son propre témoignage"
  on public.temoignages for insert
  with check (auth.uid() = profile_id);

-- Un utilisateur peut supprimer son propre témoignage
create policy "Supprimer son propre témoignage"
  on public.temoignages for delete
  using (auth.uid() = profile_id);

-- --- EVENEMENTS ---

-- Tout le monde peut lire les événements (lecture seule publique)
create policy "Événements visibles par tous"
  on public.evenements for select
  using (true);

-- Note : l'écriture des événements se fait uniquement depuis le dashboard
-- Supabase (Table Editor) par l'administration, pas de policy insert/update
-- côté public par défaut. À ajuster si besoin d'un back-office dédié.

-- ============================================================
-- 7. STORAGE BUCKET pour les photos de profil
-- ============================================================

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy "Photos de profil visibles par tous"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "Un utilisateur peut uploader sa propre photo"
  on storage.objects for insert
  with check (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Un utilisateur peut remplacer sa propre photo"
  on storage.objects for update
  using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

-- ============================================================
-- 8. INDEX pour accélérer la recherche dans l'annuaire
-- ============================================================

create index profiles_promotion_idx on public.profiles(promotion);
create index profiles_serie_idx on public.profiles(serie);
create index profiles_nom_idx on public.profiles(nom);

-- ============================================================
-- FIN DU SCRIPT
-- Après exécution, récupérer dans Project Settings > API :
--   - Project URL
--   - anon public key
-- Ces deux valeurs sont à coller dans js/supabase-config.js
-- ============================================================
