/* ============================================================
   article.js
   Scripts extraits de article.html
   LIDD -- Lycee Inter-Departemental de Djambala
   ============================================================ */

/* ====== NAVBAR ====== */
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
});


/* ====== BURGER ====== */
const burger = document.getElementById('burger');
const mobileNav = document.getElementById('mobile-nav');
const navOverlay = document.getElementById('nav-overlay');
const mobileNavClose = document.getElementById('mobileNavClose');

function openMenu() {
  burger.classList.add('open');
  mobileNav.classList.add('open');
  navOverlay.classList.add('open');

  document.body.style.overflow = 'hidden';
  document.documentElement.style.overflow = 'hidden';
}

function closeMenu() {
  burger.classList.remove('open');
  mobileNav.classList.remove('open');
  navOverlay.classList.remove('open');

  document.body.style.overflow = '';
  document.documentElement.style.overflow = '';
}

burger.addEventListener('click', () => {
  mobileNav.classList.contains('open') ? closeMenu() : openMenu();
});

navOverlay.addEventListener('click', closeMenu);
mobileNavClose.addEventListener('click', closeMenu);

mobileNav.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', closeMenu);
});


/* ============================================================
   VIDEO LIGHTBOX
   Gère :
   - YouTube externe
   - Vidéo locale hébergée par le LIDD

   Le moteur de lecture (détection du type, construction de
   l'iframe YouTube ou du <video> natif, correction de
   l'erreur 153) vit désormais dans vib-player.js et est
   partagé avec actualites.js. Ce fichier ne fait qu'y brancher
   les éléments DOM propres à la page article.
   ============================================================ */

const vibArticlePlayer = VIBPlayer.create({
  lightboxId: 'videoLightbox',
  playerId: 'vlbPlayer',
  closeId: 'vlbClose',
  youtubeFrameClass: 'vlb-youtube-frame',
  localVideoClass: 'vlb-local-video'
});

function openVideo(media) {
  vibArticlePlayer?.open(media);
}

function closeVideo() {
  vibArticlePlayer?.close();
}




/* ============================================================
   DONNÉES DES ARTICLES
   Déplacées vers articles-data.js (source unique de vérité,
   partagée avec index.html et actualites.html).
   Ce fichier charge articles-data.js AVANT article.js,
   donc ARTICLES et RELATED_IMGS restent disponibles ici
   tels quels, sans aucun changement au code plus bas.
   ============================================================ */



/* ============================================================
   RENDER
   ============================================================ */

(function() {
  const params = new URLSearchParams(window.location.search);

  const id = params.get('id');

  const content = document.getElementById('artContent');
  const breadTitle = document.getElementById('artBreadTitle');

  const art = ARTICLES[id];


  /* ---- Article introuvable ---- */

  if (!art) {
    content.innerHTML = `
      <div class="art-404">
        <i class="fa-solid fa-file-circle-question"></i>

        <h2>Article introuvable</h2>

        <p>L'article demandé n'existe pas ou a été déplacé.</p>

        <a
          href="actualites.html"
          style="
            display:inline-flex;
            align-items:center;
            gap:8px;
            padding:12px 24px;
            background:var(--vert);
            color:#fff;
            border-radius:8px;
            font-size:0.75rem;
            font-weight:700;
            letter-spacing:0.1em;
            text-transform:uppercase;
          "
        >
          <i class="fa-solid fa-arrow-left"></i>
          Retour aux actualités
        </a>
      </div>
    `;

    return;
  }


  /* ---- Mise à jour titre onglet ---- */

  document.title = `${art.titre} — LIDD`;

  breadTitle.textContent =
    art.titre.length > 48
      ? art.titre.slice(0, 48) + '…'
      : art.titre;


  /* ==========================================================
     MÉDIA PRINCIPAL
     ========================================================== */

  let mediaHtml = '';


  /* ---- IMAGE ---- */

  if (art.media.type === 'image') {
    mediaHtml = `
      <img
        src="${art.media.src}"
        alt="${art.titre}"
        class="art-hero-img"
        loading="lazy"
      />

      <p class="art-hero-caption">
        ${art.media.caption}
      </p>
    `;
  }


  /* ---- YOUTUBE / VIDEO LEGACY / VIDEO LOCALE ---- */

  else if (
    art.media.type === 'youtube' ||
    art.media.type === 'local-video' ||
    art.media.type === 'video'
  ) {

    /*
     * Pour la compatibilité :
     * - youtube = nouveau type
     * - video = ancien type
     * - local-video = nouveau type local
     */

    const isYouTube =
      art.media.type === 'youtube' ||
      (
        art.media.type === 'video' &&
        (
          art.media.youtubeId ||
          String(art.media.src || '').includes('youtube.com')
        )
      );

    const mediaJson = JSON.stringify(art.media)
      .replace(/\\/g, '\\\\')
      .replace(/'/g, "\\'")
      .replace(/"/g, '&quot;');

    /*
     * On utilise un attribut data-media plutôt que d'injecter
     * directement l'objet JavaScript dans onclick.
     *
     * Le JSON sera lu au moment du clic.
     */
    const videoButton = `
      <div
        class="art-video-thumb"
        data-video-media='${mediaJson}'
        role="button"
        tabindex="0"
        aria-label="Lire la vidéo"
      >
        <img
          src="${art.media.thumb}"
          alt="${art.titre}"
          loading="lazy"
        />

        <div class="art-play-btn">
          <i class="fa-solid fa-play"></i>
        </div>
      </div>
    `;

    const youtubeLink = isYouTube && art.media.youtubeId
      ? `
          <a
            href="https://www.youtube.com/watch?v=${encodeURIComponent(art.media.youtubeId)}"
            target="_blank"
            rel="noopener noreferrer"
            style="color:var(--vert)"
          >
            Ouvrir sur YouTube
            <i
              class="fa-solid fa-arrow-up-right-from-square"
              style="font-size:0.65rem"
            ></i>
          </a>
        `
      : '';

    const captionSeparator = youtubeLink ? ' — ' : '';

    mediaHtml = `
      <div class="art-video-wrap">
        ${videoButton}
      </div>

      <p class="art-hero-caption">
        ${art.media.caption}
        ${captionSeparator}
        ${youtubeLink}
      </p>
    `;
  }


  /* ==========================================================
     ARTICLES LIÉS
     ========================================================== */

  let relatedHtml = '';

  if (art.related && art.related.length) {
    const cards = art.related.map(rid => {
      const r = ARTICLES[rid];

      if (!r) return '';

      return `
        <a
          href="article.html?id=${r.id}"
          class="art-related-card"
        >
          <img
            src="${RELATED_IMGS[r.id] || __liddImg('hero/1.jpg')}"
            alt="${r.titre}"
            class="art-related-img"
            loading="lazy"
          />

          <div class="art-related-body">
            <span class="art-related-titre">${r.titre}</span>

            <p class="art-related-date">
              <i class="fa-regular fa-calendar"></i>
              ${r.date}
            </p>
          </div>
        </a>
      `;
    }).join('');

    relatedHtml = `
      <div class="art-related">
        <p class="art-related-title">À lire aussi</p>

        <div class="art-related-grid">
          ${cards}
        </div>
      </div>
    `;
  }


  /* ==========================================================
     INJECTION DE L'ARTICLE
     ========================================================== */

  content.innerHTML = `
    <span class="art-cat ${art.cat}">
      <i class="fa-solid ${art.catIcon}"></i>
      ${art.catLabel}
    </span>

    <h1 class="art-title">
      ${art.titre}
    </h1>

    <div class="art-meta">
      <div class="art-meta-item">
        <i class="fa-regular fa-calendar"></i>
        ${art.date}
      </div>

      <div class="art-meta-item">
        <i class="fa-solid fa-pen-nib"></i>
        ${art.auteur}
      </div>
    </div>

    ${mediaHtml}

    <div class="art-body">
      ${art.corps}
    </div>

    <div class="art-footer">
      <a href="actualites.html" class="art-back">
        <i class="fa-solid fa-arrow-left"></i>
        Retour aux actualités
      </a>

      <div class="art-share">
        <span>Partager</span>

        <button
          class="art-share-btn"
          title="Copier le lien"
          onclick="navigator.clipboard.writeText(location.href)"
        >
          <i class="fa-solid fa-link"></i>
        </button>

        <a
          href="https://wa.me/?text=${encodeURIComponent(art.titre + ' — ' + location.href)}"
          target="_blank"
          rel="noopener noreferrer"
          class="art-share-btn"
          title="WhatsApp"
        >
          <i class="fa-brands fa-whatsapp"></i>
        </a>

        <a
          href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(location.href)}"
          target="_blank"
          rel="noopener noreferrer"
          class="art-share-btn"
          title="Facebook"
        >
          <i class="fa-brands fa-facebook-f"></i>
        </a>
      </div>
    </div>

    ${relatedHtml}
  `;


  /* ==========================================================
     ACTIVATION DES BOUTONS VIDÉO
     ========================================================== */

  const videoThumbs = content.querySelectorAll('[data-video-media]');

  videoThumbs.forEach(videoThumb => {

    function triggerVideo() {
      const rawMedia = videoThumb.getAttribute('data-video-media');

      if (!rawMedia) return;

      try {
        /*
         * Le JSON a été placé dans un attribut HTML.
         * On restaure les guillemets convertis.
         */
        const decodedMedia = rawMedia.replace(/&quot;/g, '"');

        const media = JSON.parse(decodedMedia);

        openVideo(media);

      } catch (error) {
        console.error(
          'Impossible de lire les données vidéo de l’article.',
          error
        );
      }
    }


    videoThumb.addEventListener('click', triggerVideo);


    videoThumb.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerVideo();
      }
    });

  });

})();