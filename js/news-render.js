/* ============================================================
   news-render.js
   Moteur de rendu des actualités — LIDD

   Lit la source unique de vérité (ARTICLES, dans articles-data.js)
   et génère le HTML pour :
   - le slider "Actualités récentes" de la page d'accueil
   - la section "À la une" de la page actualités
   - la grille secondaire (3 cartes) de la page actualités
   - la liste "archives" des articles plus anciens (5e et suivants)

   Rien de spécifique à une page n'est codé ici : chaque page
   appelle uniquement les fonctions dont elle a besoin, avec les
   IDs de conteneurs qu'elle possède déjà dans son HTML.

   Dépend de : articles-data.js (doit être chargé avant ce fichier)
   ============================================================ */

(function (global) {
  'use strict';

  /* ==========================================================
     TRI PAR DATE — du plus récent au plus ancien

     Les dates du mini-CMS sont écrites en français
     ("20 juin 2026"). On les convertit pour pouvoir trier.
     ========================================================== */

  const MOIS_FR = {
    'janvier': 0, 'février': 1, 'fevrier': 1, 'mars': 2, 'avril': 3,
    'mai': 4, 'juin': 5, 'juillet': 6, 'août': 7, 'aout': 7,
    'septembre': 8, 'octobre': 9, 'novembre': 10, 'décembre': 11, 'decembre': 11
  };

  function parseArticleDate(dateStr) {
    if (!dateStr) return new Date(0);

    const parts = String(dateStr).toLowerCase().trim().split(/\s+/);

    if (parts.length === 3) {
      const day = parseInt(parts[0], 10);
      const month = MOIS_FR[parts[1]];
      const year = parseInt(parts[2], 10);

      if (!isNaN(day) && month !== undefined && !isNaN(year)) {
        return new Date(year, month, day);
      }
    }

    /* Repli : tente le parsing natif, sinon date très ancienne
       pour ne jamais faire planter le tri. */
    const fallback = new Date(dateStr);
    return isNaN(fallback.getTime()) ? new Date(0) : fallback;
  }

  function getSortedArticles() {
    if (typeof ARTICLES === 'undefined') {
      console.error('[news-render] ARTICLES introuvable. articles-data.js est-il chargé avant news-render.js ?');
      return [];
    }

    return Object.values(ARTICLES).sort(
      (a, b) => parseArticleDate(b.date) - parseArticleDate(a.date)
    );
  }

  /* ==========================================================
     UTILITAIRES
     ========================================================== */

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /*
   * Détermine l'image à afficher pour un article, quel que soit
   * le type de média (image, youtube, local-video).
   */
  function getArticleImage(art) {
    if (!art.media) return '';
    if (art.media.type === 'image') return art.media.src;
    if (art.media.thumb) return art.media.thumb;
    return '';
  }

  function getVideoDataAttrs(art) {
    if (!art.media || art.media.type === 'image') return '';

    const isYouTube =
      art.media.type === 'youtube' ||
      (art.media.type === 'video' &&
        (art.media.youtubeId || String(art.media.src || '').includes('youtube.com')));

    if (isYouTube) {
      return `data-video-type="youtube" data-youtube-id="${escapeHtml(art.media.youtubeId || '')}"`;
    }

    if (art.media.type === 'local-video') {
      return `data-video-type="local-video" data-video-src="${escapeHtml(art.media.src || '')}"`;
    }

    return '';
  }

  /* ==========================================================
     RENDU — SLIDER ACCUEIL (index.html)
     Reprend exactement la structure .actu-slide déjà stylée,
     pour que index.js (navigation, autoplay) continue de
     fonctionner sans aucune modification.
     ========================================================== */

  function renderHomeSlider(containerId, options) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const opts = options || {};
    const count = opts.count || 3;
    const articles = getSortedArticles().slice(0, count);

    if (!articles.length) return;

    container.innerHTML = articles.map((art, index) => {
      /*
       * index.js cherche #actuPrev / #actuNext (IDs, une seule
       * fois) en plus de .actu-prev / .actu-next (classes, sur
       * toutes les slides). On reproduit exactement ce schéma
       * pour ne rien casser dans index.js.
       */
      const isFirst = index === 0;
      const prevId = isFirst ? ' id="actuPrev"' : '';
      const nextId = isFirst ? ' id="actuNext"' : '';
      const prevClass = isFirst ? 'actu-btn' : 'actu-btn actu-prev';
      const nextClass = isFirst ? 'actu-btn' : 'actu-btn actu-next';

      return `
        <div class="actu-slide">
          <img src="${escapeHtml(getArticleImage(art))}" alt="${escapeHtml(art.titre)}" class="actu-img" />
          <div class="actu-info">
            <p class="actu-date"><i class="fa-regular fa-calendar"></i> ${escapeHtml(art.date)}</p>
            <h3 class="actu-title">${escapeHtml(art.titre)}</h3>
            <p class="actu-desc">${escapeHtml(art.chapeau || '')}</p>
            <a href="${opts.articleBasePath || 'pages/article.html'}?id=${encodeURIComponent(art.id)}" class="btn-primary" style="display:inline-flex">Lire l'article</a>
            <div class="actu-controls">
              <button class="${prevClass}"${prevId}><i class="fa-solid fa-arrow-left"></i></button>
              <button class="${nextClass}"${nextId}><i class="fa-solid fa-arrow-right"></i></button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  /* ==========================================================
     RENDU — À LA UNE (actualites.html)
     ========================================================== */

  function renderUne(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const articles = getSortedArticles();
    if (!articles.length) return;

    const art = articles[0];

    container.innerHTML = `
      <div class="une-img-wrap">
        <img
          src="${escapeHtml(getArticleImage(art))}"
          alt="${escapeHtml(art.titre)}"
          class="une-img"
          loading="lazy"
        />
      </div>

      <div class="une-body">
        <span class="actu-cat ${escapeHtml(art.cat)}">
          <i class="fa-solid ${escapeHtml(art.catIcon)}"></i> ${escapeHtml(art.catLabel)}
        </span>

        <p class="une-date">
          <i class="fa-regular fa-calendar"></i> ${escapeHtml(art.date)}
        </p>

        <a href="article.html?id=${encodeURIComponent(art.id)}" class="une-titre">
          ${escapeHtml(art.titre)}
        </a>

        <p class="une-chapeau">
          ${escapeHtml(art.chapeau || '')}
        </p>

        <a href="article.html?id=${encodeURIComponent(art.id)}" class="une-lire">
          Lire l'article <i class="fa-solid fa-arrow-right"></i>
        </a>
      </div>
    `;
  }

  /* ==========================================================
     RENDU — GRILLE SECONDAIRE (actualites.html)
     Affiche les articles 2, 3 et 4 (après la une).
     Gère la carte vidéo comme les cartes image, via les
     mêmes data-attributes lus par mediaFromElement() dans
     actualites.js.
     ========================================================== */

  function renderGrilleSecondaire(containerId, options) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const opts = options || {};
    const count = opts.count || 3;
    const articles = getSortedArticles().slice(1, 1 + count);

    container.innerHTML = articles.map(art => {
      const isVideo = art.media && art.media.type !== 'image';
      const videoAttrs = getVideoDataAttrs(art);

      return `
        <div class="actu-card-sec ${isVideo ? 'actu-card-video' : ''}">
          <div
            class="actu-sec-img-wrap ${isVideo ? 'actu-video-thumb' : ''}"
            ${isVideo ? `role="button" tabindex="0" aria-label="Lire ${escapeHtml(art.titre)}" ${videoAttrs}` : ''}
          >
            <img
              src="${escapeHtml(getArticleImage(art))}"
              alt="${escapeHtml(art.titre)}"
              class="actu-sec-img"
              loading="lazy"
            />
            ${isVideo ? `
              <div class="actu-play-overlay">
                <div class="actu-play-btn"><i class="fa-solid fa-play"></i></div>
              </div>
              <span class="actu-video-badge"><i class="fa-solid fa-video"></i> Vidéo</span>
            ` : ''}
          </div>

          <div class="actu-sec-body">
            <span class="actu-cat ${escapeHtml(art.cat)}">
              <i class="fa-solid ${escapeHtml(art.catIcon)}"></i> ${escapeHtml(art.catLabel)}
            </span>

            <p class="actu-sec-date">
              <i class="fa-regular fa-calendar"></i> ${escapeHtml(art.date)}
            </p>

            <a href="article.html?id=${encodeURIComponent(art.id)}" class="actu-sec-titre">
              ${escapeHtml(art.titre)}
            </a>

            <p class="actu-sec-resume">
              ${escapeHtml(art.chapeau || '')}
            </p>

            <div style="display:flex;gap:10px;margin-top:auto;flex-wrap:wrap">
              ${isVideo ? `
                <button class="actu-lire-plus" type="button" ${videoAttrs}>
                  <i class="fa-solid fa-play"></i> Regarder
                </button>
              ` : ''}
              <a href="article.html?id=${encodeURIComponent(art.id)}" class="actu-lire-plus">
                Lire <i class="fa-solid fa-arrow-right"></i>
              </a>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  /* ==========================================================
     RENDU — ARCHIVES (liste horizontale)
     Affiche automatiquement le 5e article et les suivants.
     Si moins de 5 articles existent, la section reste vide
     et masquée : rien à afficher n'est pas une erreur.
     ========================================================== */

  function renderArchives(containerId, sectionWrapperId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const articles = getSortedArticles().slice(4);
    const wrapper = sectionWrapperId
      ? document.getElementById(sectionWrapperId)
      : null;

    if (!articles.length) {
      container.innerHTML = '';
      if (wrapper) wrapper.style.display = 'none';
      return;
    }

    if (wrapper) wrapper.style.display = '';

    container.innerHTML = articles.map(art => `
      <div class="actu-list-item">
        <img
          src="${escapeHtml(getArticleImage(art))}"
          alt="${escapeHtml(art.titre)}"
          class="actu-list-img"
          loading="lazy"
        />

        <div class="actu-list-body">
          <span class="actu-cat ${escapeHtml(art.cat)}">
            <i class="fa-solid ${escapeHtml(art.catIcon)}"></i> ${escapeHtml(art.catLabel)}
          </span>

          <a href="article.html?id=${encodeURIComponent(art.id)}" class="actu-list-titre">
            ${escapeHtml(art.titre)}
          </a>

          <p class="actu-list-resume">
            ${escapeHtml(art.chapeau || '')}
          </p>

          <p style="font-size:0.65rem;color:var(--gris-l);margin-top:8px;display:flex;align-items:center;gap:6px;">
            <i class="fa-regular fa-calendar" style="color:var(--vert)"></i>
            ${escapeHtml(art.date)}
          </p>
        </div>
      </div>
    `).join('');
  }

  global.NewsRender = {
    getSortedArticles,
    renderHomeSlider,
    renderUne,
    renderGrilleSecondaire,
    renderArchives
  };

})(window);
