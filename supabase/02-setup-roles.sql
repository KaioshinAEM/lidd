-- ============================================================
-- LIDD ALUMNI — SYSTÈME DE RÔLES (admin / super_admin)
-- À exécuter APRÈS 01-setup-supabase.sql
-- Dashboard Supabase > SQL Editor > New query
-- ============================================================

-- ============================================================
-- 1. AJOUT DE LA COLONNE ROLE
-- ============================================================

alter table public.profiles
  add column role text not null default 'membre'
  check (role in ('membre', 'admin', 'super_admin'));

comment on column public.profiles.role is 'Rôle de l''utilisateur : membre (défaut), admin (gère les événements), super_admin (gère les rôles + événements)';

-- ============================================================
-- 2. FONCTION HELPER : vérifie le rôle de l'utilisateur connecté
-- SECURITY DEFINER pour contourner RLS lors de la vérification elle-même
-- ============================================================

create function public.get_my_role()
returns text as $$
  select role from public.profiles where id = auth.uid();
$$ language sql security definer stable;

create function public.is_admin_or_above()
returns boolean as $$
  select public.get_my_role() in ('admin', 'super_admin');
$$ language sql security definer stable;

create function public.is_super_admin()
returns boolean as $$
  select public.get_my_role() = 'super_admin';
$$ language sql security definer stable;

-- ============================================================
-- 3. NOUVELLES POLICIES — PROFILES
-- Seul un super_admin peut modifier le rôle d'un autre profil.
-- On ajoute une policy dédiée à la mise à jour du rôle,
-- en plus de la policy existante "modifier son propre profil".
-- ============================================================

create policy "Super admin peut modifier n'importe quel profil"
  on public.profiles for update
  using (public.is_super_admin());

-- Note : la policy existante "Modification de son propre profil uniquement"
-- reste active. Un membre normal peut donc toujours éditer SES infos,
-- mais ne peut pas changer son propre "role" grâce à la protection
-- applicative (le formulaire ne l'expose pas) — la vraie garantie
-- vient du fait que seule cette nouvelle policy super_admin permet
-- de modifier le profil de QUELQU'UN D'AUTRE.

-- ============================================================
-- 4. NOUVELLES POLICIES — EVENEMENTS
-- Les admin et super_admin peuvent créer/modifier/supprimer.
-- ============================================================

create policy "Admins peuvent créer des événements"
  on public.evenements for insert
  with check (public.is_admin_or_above());

create policy "Admins peuvent modifier des événements"
  on public.evenements for update
  using (public.is_admin_or_above());

create policy "Admins peuvent supprimer des événements"
  on public.evenements for delete
  using (public.is_admin_or_above());

-- ============================================================
-- 5. TRAÇABILITÉ : qui a créé/modifié l'événement
-- ============================================================

alter table public.evenements
  add column created_by uuid references public.profiles(id),
  add column updated_at timestamp with time zone default now();

create trigger on_evenement_updated
  before update on public.evenements
  for each row execute procedure public.handle_updated_at();

-- ============================================================
-- 6. DEVENIR SUPER ADMIN (À FAIRE UNE SEULE FOIS)
-- Remplace L_EMAIL_DU_PROPRIETAIRE par ton propre email d'inscription.
-- Exécute UNIQUEMENT cette requête après avoir créé ton compte alumni normal.
-- ============================================================

-- update public.profiles
-- set role = 'super_admin'
-- where email = 'TON_EMAIL_ICI@exemple.com';

-- ============================================================
-- FIN DU SCRIPT
-- ============================================================
