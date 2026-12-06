/* ============================================================
   CONFIGURATION SUPABASE — LIDD ALUMNI
   À compléter avec tes propres identifiants de projet.
   Trouvables dans : Dashboard Supabase > Project Settings > API
   ============================================================ */

const SUPABASE_URL = 'https://zhdknawsrkjduhyegdmx.supabase.co';   // Project URL
const SUPABASE_ANON_KEY = '**';        // clé "publishable" (anon public) — Project Settings > API

// Client Supabase partagé — chargé via CDN dans chaque page HTML
// <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/* ============================================================
   HELPERS D'AUTHENTIFICATION — réutilisés sur toutes les pages
   ============================================================ */

// Récupère l'utilisateur actuellement connecté (ou null)
async function getCurrentUser() {
  const { data: { user } } = await supabaseClient.auth.getUser();
  return user;
}

// Récupère le profil complet de l'utilisateur connecté
async function getCurrentProfile() {
  const user = await getCurrentUser();
  if (!user) return null;
  const { data, error } = await supabaseClient
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();
  if (error) { console.error('Erreur profil:', error); return null; }
  return data;
}

// Déconnexion
async function signOut() {
  await supabaseClient.auth.signOut();
  window.location.href = 'connexion.html';
}

// Protège une page : redirige vers connexion si non connecté
async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    window.location.href = 'connexion.html';
    return null;
  }
  return user;
}

/* ============================================================
   HELPERS DE RÔLE — admin / super_admin
   ============================================================ */

// Récupère le rôle du profil connecté ('membre' par défaut si non connecté)
async function getMyRole() {
  const profile = await getCurrentProfile();
  return profile ? profile.role || 'membre' : null;
}

// true si admin ou super_admin
async function isAdminOrAbove() {
  const role = await getMyRole();
  return role === 'admin' || role === 'super_admin';
}

// true si super_admin uniquement
async function isSuperAdmin() {
  const role = await getMyRole();
  return role === 'super_admin';
}

// Protège une page réservée aux super_admin : redirige sinon (silencieusement, sans révéler l'existence de la page)
async function requireSuperAdmin() {
  const user = await requireAuth();
  if (!user) return null;
  const superAdmin = await isSuperAdmin();
  if (!superAdmin) {
    window.location.href = 'accueil.html';
    return null;
  }
  return user;
}

// Protège une action/page réservée aux admin+ : redirige sinon
async function requireAdmin() {
  const user = await requireAuth();
  if (!user) return null;
  const admin = await isAdminOrAbove();
  if (!admin) {
    window.location.href = 'accueil.html';
    return null;
  }
  return user;
}

/* ============================================================
   HELPERS MFA (2FA TOTP) — pour la page super-admin
   ============================================================ */

// Vérifie si l'utilisateur a déjà un facteur TOTP vérifié enrôlé
async function hasMfaEnrolled() {
  const { data, error } = await supabaseClient.auth.mfa.listFactors();
  if (error) { console.error('Erreur MFA listFactors:', error); return false; }
  return (data.totp || []).some(f => f.status === 'verified');
}

// Récupère le niveau d'assurance actuel de la session (aal1 = mot de passe seul, aal2 = MFA validé)
async function getCurrentAAL() {
  const { data, error } = await supabaseClient.auth.mfa.getAuthenticatorAssuranceLevel();
  if (error) { console.error('Erreur AAL:', error); return null; }
  return data.currentLevel; // 'aal1' ou 'aal2'
}

// Met à jour la navbar selon l'état de connexion (à appeler sur chaque page)
async function updateAuthNav() {
  const user = await getCurrentUser();
  const loggedInEls = document.querySelectorAll('[data-auth="logged-in"]');
  const loggedOutEls = document.querySelectorAll('[data-auth="logged-out"]');
  const adminOnlyEls = document.querySelectorAll('[data-auth="admin-only"]');

  loggedInEls.forEach(el => el.style.display = user ? '' : 'none');
  loggedOutEls.forEach(el => el.style.display = user ? 'none' : '');

  let isAdminUser = false;
  if (user) {
    const profile = await getCurrentProfile();
    document.querySelectorAll('[data-auth="user-name"]').forEach(el => {
      el.textContent = profile ? `${profile.prenom} ${profile.nom}` : user.email;
    });
    document.querySelectorAll('[data-auth="user-avatar"]').forEach(el => {
      if (profile && profile.photo_url) el.src = profile.photo_url;
    });
    isAdminUser = !!(profile && (profile.role === 'admin' || profile.role === 'super_admin'));
  }

  // Sécurité : retire complètement l'élément du DOM si non-admin,
  // plutôt que de le masquer en CSS (invisible même à l'inspection du code source)
  if (!isAdminUser) {
    adminOnlyEls.forEach(el => el.remove());
  } else {
    adminOnlyEls.forEach(el => el.style.display = '');
  }
}

/* ============================================================
   SYSTÈME DE BADGES ALUMNI
   ============================================================ */

const BADGE_META = {
  verified: {
    label: 'Alumni Verified',
    shortLabel: 'Vérifié',
    img: '../assets/images/logos/logo-lidd.png',
    color: '#0a6899',
    desc: "Identité et parcours au LIDD confirmés par l'administration."
  },
  contributor: {
    label: 'Alumni Contributor',
    shortLabel: 'Contributor',
    img: '../assets/images/logos/logo-lidd.png',
    color: '#1B7A3E',
    desc: 'Participe activement à la vie du réseau des anciens élèves.'
  },
  mentor: {
    label: 'Alumni Mentor',
    shortLabel: 'Mentor',
    img: '../assets/images/logos/logo-lidd.png',
    color: '#F2B705',
    desc: "Accompagne d'autres anciens ou élèves actuels dans leur parcours."
  },
  ambassador: {
    label: 'Alumni Ambassador',
    shortLabel: 'Ambassador',
    img: '../assets/images/logos/logo-lidd.png',
    color: '#C0392B',
    desc: 'Représente et fait rayonner le LIDD à l\'extérieur.'
  }
};

// Génère le HTML d'un petit badge inline (à côté d'un nom, ex: annuaire, témoignages)
function renderBadgeInline(badgeKey) {
  if (!badgeKey || !BADGE_META[badgeKey]) return '';
  const b = BADGE_META[badgeKey];
  return `<img src="${b.img}" alt="${b.label}" title="${b.label}" class="alumni-badge-icon" style="width:16px;height:16px;border-radius:50%;display:inline-block;vertical-align:middle;margin-left:4px;" />`;
}

// Génère le HTML d'un badge complet avec libellé (ex: page profil)
function renderBadgeFull(badgeKey) {
  if (!badgeKey || !BADGE_META[badgeKey]) return '';
  const b = BADGE_META[badgeKey];
  return `
    <span class="alumni-badge-full" style="display:inline-flex;align-items:center;gap:6px;background:${b.color}15;color:${b.color};border:1px solid ${b.color}30;padding:5px 12px;border-radius:100px;font-size:0.72rem;font-weight:700;">
      <img src="${b.img}" alt="" style="width:16px;height:16px;border-radius:50%;" />
      ${b.label}
    </span>`;
}

/* ============================================================
   HELPERS DIVERS
   ============================================================ */

// Formate "2019" -> "Promotion 2019"
function formatPromotion(annee) {
  return annee ? `Promotion ${annee}` : 'Promotion non renseignée';
}

// Génère les initiales pour un avatar de secours (si pas de photo)
function getInitials(prenom, nom) {
  const p = prenom ? prenom.charAt(0).toUpperCase() : '';
  const n = nom ? nom.charAt(0).toUpperCase() : '';
  return p + n || '?';
}

// Échappe le HTML (texte ET attributs) pour éviter l'injection dans les templates dynamiques.
// Les guillemets sont échappés : indispensable car les valeurs sont insérées dans des attributs (alt="...", src="...").
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Valide une URL saisie par un utilisateur : n'accepte que http(s). Retourne '' sinon
// (bloque les liens "javascript:" et assimilés).
function safeUrl(url) {
  if (!url) return '';
  try {
    const u = new URL(String(url).trim(), window.location.href);
    return (u.protocol === 'http:' || u.protocol === 'https:') ? u.href : '';
  } catch (e) {
    return '';
  }
}
