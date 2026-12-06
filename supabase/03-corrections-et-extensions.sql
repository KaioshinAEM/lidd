-- ============================================================
-- LIDD ALUMNI — CORRECTIONS ET EXTENSIONS
-- À exécuter APRÈS 01-setup-supabase.sql et 02-setup-roles.sql
-- Dashboard Supabase > SQL Editor > New query
-- Script rejouable : peut être exécuté plusieurs fois sans erreur.
-- ============================================================

-- ============================================================
-- 1. COLONNES MANQUANTES SUR PROFILES
-- Le code (admin, annuaire, profil, témoignages) utilise :
--   badge, verification_status, matricule
-- mais elles n'étaient créées par aucun des scripts 01 / 02.
-- ============================================================

alter table public.profiles
  add column if not exists badge text
    check (badge in ('verified', 'contributor', 'mentor', 'ambassador')),
  add column if not exists matricule text,
  add column if not exists verification_status text not null default 'en_attente'
    check (verification_status in ('en_attente', 'verifie', 'rejete'));

-- Les administrateurs déjà en place sont considérés comme vérifiés
update public.profiles
set verification_status = 'verifie'
where role in ('admin', 'super_admin') and verification_status = 'en_attente';

-- ============================================================
-- 2. INSCRIPTION : enregistrer l'année de sortie et le matricule
-- Le formulaire envoie promotion + matricule, mais l'ancien trigger
-- ne copiait que nom / prénom / email : ces deux valeurs étaient perdues
-- et l'onglet « Vérifications » affichait un matricule vide.
-- ============================================================

create or replace function public.handle_new_user()
returns trigger as $$
declare
  promo integer;
begin
  begin
    promo := nullif(new.raw_user_meta_data->>'promotion', '')::integer;
  exception when others then
    promo := null;
  end;

  insert into public.profiles (id, nom, prenom, email, promotion, matricule)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nom', ''),
    coalesce(new.raw_user_meta_data->>'prenom', ''),
    new.email,
    promo,
    nullif(trim(coalesce(new.raw_user_meta_data->>'matricule', '')), '')
  );
  return new;
end;
$$ language plpgsql security definer set search_path = public;

-- ============================================================
-- 3. SÉCURITÉ CRITIQUE : empêcher l'auto-promotion
-- La policy « Modification de son propre profil uniquement » autorise la
-- mise à jour de TOUTES les colonnes. Sans ce trigger, n'importe quel
-- membre connecté pouvait exécuter, depuis la console du navigateur :
--   supabase.from('profiles').update({ role: 'super_admin' }).eq('id', monId)
-- Désormais, seuls un super_admin (ou l'éditeur SQL / service_role,
-- où auth.uid() est nul) peuvent modifier ces champs réservés.
-- ============================================================

create or replace function public.protect_privileged_columns()
returns trigger as $$
begin
  if auth.uid() is not null and not public.is_super_admin() then
    if new.role is distinct from old.role
       or new.badge is distinct from old.badge
       or new.verification_status is distinct from old.verification_status
       or new.matricule is distinct from old.matricule
       or new.email is distinct from old.email then
      raise exception 'Modification non autorisée : champ réservé à l''administration';
    end if;
  end if;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists protect_profile_privileged on public.profiles;
create trigger protect_profile_privileged
  before update on public.profiles
  for each row execute procedure public.protect_privileged_columns();

-- Durcissement des fonctions de rôle du script 02 (search_path fixé)
alter function public.get_my_role() set search_path = public;
alter function public.is_admin_or_above() set search_path = public;
alter function public.is_super_admin() set search_path = public;

-- ============================================================
-- 4. TÉMOIGNAGES : modération réellement possible + anti-contournement
-- a) Les admins doivent voir les témoignages NON approuvés, les approuver
--    (update) et les rejeter (delete) : aucune policy ne le permettait,
--    l'onglet « Modération » restait donc vide ou en erreur.
-- b) Un membre pouvait s'insérer un témoignage avec approuve = true et
--    contourner la modération : on impose approuve = false à l'insertion.
-- ============================================================

drop policy if exists "Admins voient tous les témoignages" on public.temoignages;
create policy "Admins voient tous les témoignages"
  on public.temoignages for select
  using (public.is_admin_or_above());

drop policy if exists "Admins peuvent approuver les témoignages" on public.temoignages;
create policy "Admins peuvent approuver les témoignages"
  on public.temoignages for update
  using (public.is_admin_or_above());

drop policy if exists "Admins peuvent supprimer tout témoignage" on public.temoignages;
create policy "Admins peuvent supprimer tout témoignage"
  on public.temoignages for delete
  using (public.is_admin_or_above());

drop policy if exists "Créer son propre témoignage" on public.temoignages;
create policy "Créer son propre témoignage"
  on public.temoignages for insert
  with check (auth.uid() = profile_id and approuve = false);

-- ============================================================
-- 5. ÉVÉNEMENTS : bucket de stockage pour les images
-- admin.html téléverse dans le bucket « evenements », jamais créé.
-- ============================================================

insert into storage.buckets (id, name, public)
values ('evenements', 'evenements', true)
on conflict (id) do nothing;

drop policy if exists "Images d'événements visibles par tous" on storage.objects;
create policy "Images d'événements visibles par tous"
  on storage.objects for select
  using (bucket_id = 'evenements');

drop policy if exists "Admins peuvent ajouter des images d'événements" on storage.objects;
create policy "Admins peuvent ajouter des images d'événements"
  on storage.objects for insert
  with check (bucket_id = 'evenements' and public.is_admin_or_above());

drop policy if exists "Admins peuvent remplacer des images d'événements" on storage.objects;
create policy "Admins peuvent remplacer des images d'événements"
  on storage.objects for update
  using (bucket_id = 'evenements' and public.is_admin_or_above());

drop policy if exists "Admins peuvent supprimer des images d'événements" on storage.objects;
create policy "Admins peuvent supprimer des images d'événements"
  on storage.objects for delete
  using (bucket_id = 'evenements' and public.is_admin_or_above());

-- ============================================================
-- 6. SUPPRESSION DE COMPTE
-- L'ancien code supprimait seulement la ligne de profiles : aucune policy
-- DELETE n'existait (la suppression échouait sans erreur) et, même
-- réussie, le compte de connexion restait actif. Cette fonction supprime
-- le compte auth ; la cascade supprime profil + témoignages.
-- ============================================================

create or replace function public.delete_my_account()
returns void as $$
begin
  if auth.uid() is null then
    raise exception 'Non connecté';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$ language plpgsql security definer set search_path = public, auth;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- Un admin qui a créé des événements ne doit pas bloquer la suppression de son compte
alter table public.evenements
  drop constraint if exists evenements_created_by_fkey;
alter table public.evenements
  add constraint evenements_created_by_fkey
  foreign key (created_by) references public.profiles(id) on delete set null;

-- ============================================================
-- FIN DU SCRIPT
-- ============================================================
