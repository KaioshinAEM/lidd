/* ============================================================
   actualites.js
   Scripts extraits de actualites.html
   LIDD -- Lycee Inter-Departemental de Djambala
   ============================================================ */


/* ============================================================
   NAVBAR
   ============================================================ */

const navbar = document.getElementById('navbar');

if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  });
}


/* ============================================================
   VIDEO LIGHTBOX
   Support :
   - YouTube
   - vidéo locale du LIDD
   - ancien format "video" conservé pour compatibilité

   Le moteur de lecture (détection du type, construction de
   l'iframe YouTube ou du <video> natif, correction de
   l'erreur 153) vit désormais dans vib-player.js et est
   partagé avec article.js. Ce fichier ne fait qu'y brancher
   les éléments DOM propres à la page actualités.
   ============================================================ */

const vibActuPlayer = VIBPlayer.create({
  lightboxId: 'actuVideoLightbox',
  playerId: 'avlbPlayer',
  closeId: 'avlbClose',
  youtubeFrameClass: 'avlb-youtube-frame',
  localVideoClass: 'avlb-local-video'
});

function openActuVideo(media) {
  vibActuPlayer?.open(media);
}

function closeActuVideo() {
  vibActuPlayer?.close();
}

/*
 * Compatibilité avec d'anciens appels globaux.
 *
 * Exemple ancien :
 * openActuVideo('https://www.youtube.com/embed/...')
 *
 * La fonction reste donc accessible depuis le HTML
 * ou d'autres scripts éventuels.
 */
window.openActuVideo = openActuVideo;
window.closeActuVideo = closeActuVideo;



/* ============================================================
   DÉCLENCHEURS DATA-ATTRIBUTES
   ============================================================ */

function mediaFromElement(element) {

  if (!element) {
    return null;
  }


  const type =
    element.dataset.videoType ||
    element.dataset.mediaType ||
    'youtube';


  /*
   * YouTube
   */
  if (type === 'youtube') {

    return {
      type: 'youtube',

      youtubeId:
        element.dataset.youtubeId || '',

      src:
        element.dataset.videoSrc ||
        element.dataset.src ||
        '',

      title:
        element.dataset.videoTitle ||
        element.getAttribute('aria-label') ||
        'Vidéo YouTube du LIDD'
    };
  }


  /*
   * Vidéo locale
   */
  if (type === 'local-video') {

    return {
      type: 'local-video',

      src:
        element.dataset.videoSrc ||
        element.dataset.src ||
        '',

      mimeType:
        element.dataset.mimeType ||
        'video/mp4',

      title:
        element.dataset.videoTitle ||
        element.getAttribute('aria-label') ||
        'Vidéo du LIDD'
    };
  }


  /*
   * Ancien type video
   */
  if (type === 'video') {

    return {
      type: 'video',

      youtubeId:
        element.dataset.youtubeId || '',

      src:
        element.dataset.videoSrc ||
        element.dataset.src ||
        '',

      title:
        element.dataset.videoTitle ||
        element.getAttribute('aria-label') ||
        'Vidéo du LIDD'
    };
  }


  return null;
}


/* ------------------------------------------------------------
   Brancher les cartes vidéo et boutons vidéo
   ------------------------------------------------------------ */

document
  .querySelectorAll(
    '[data-video-type], [data-media-type]'
  )
  .forEach(element => {

    const handleVideoActivation = event => {

      /*
       * Pour les éléments interactifs, empêcher le comportement
       * natif éventuel lorsqu'il est inutile.
       */
      if (
        event.type === 'keydown' &&
        event.key !== 'Enter' &&
        event.key !== ' '
      ) {
        return;
      }

      if (event.type === 'keydown') {
        event.preventDefault();
      }


      const media = mediaFromElement(element);

      if (!media) {
        console.error(
          '[LIDD] Impossible de déterminer le média vidéo.',
          element
        );

        return;
      }


      openActuVideo(media);
    };


    element.addEventListener(
      'click',
      handleVideoActivation
    );


    /*
     * Accessibilité clavier pour les miniatures
     * et autres éléments rendus interactifs.
     */
    if (
      element.matches(
        '[role="button"], button, [tabindex]'
      )
    ) {
      element.addEventListener(
        'keydown',
        handleVideoActivation
      );
    }
  });


/* ============================================================
   BURGER / MENU MOBILE
   ============================================================ */

const burger = document.getElementById('burger');
const mobileNav = document.getElementById('mobile-nav');
const navOverlay = document.getElementById('nav-overlay');
const mobileNavClose = document.getElementById('mobileNavClose');


function openMenu() {

  if (!burger || !mobileNav || !navOverlay) {
    return;
  }

  burger.classList.add('open');

  mobileNav.classList.add('open');

  navOverlay.classList.add('open');

  document.body.style.overflow = 'hidden';

  document.documentElement.style.overflow = 'hidden';
}


function closeMenu() {

  if (!burger || !mobileNav || !navOverlay) {
    return;
  }

  burger.classList.remove('open');

  mobileNav.classList.remove('open');

  navOverlay.classList.remove('open');

  document.body.style.overflow = '';

  document.documentElement.style.overflow = '';
}


if (burger) {
  burger.addEventListener('click', () => {

    mobileNav.classList.contains('open')
      ? closeMenu()
      : openMenu();

  });
}


if (navOverlay) {
  navOverlay.addEventListener('click', closeMenu);
}


if (mobileNavClose) {
  mobileNavClose.addEventListener(
    'click',
    closeMenu
  );
}


if (mobileNav) {
  mobileNav
    .querySelectorAll('a')
    .forEach(link => {
      link.addEventListener(
        'click',
        closeMenu
      );
    });
}


/* ============================================================
   CALENDRIER INTERACTIF
   ============================================================ */

(function() {

  const MOIS = [
    'Janvier',
    'Février',
    'Mars',
    'Avril',
    'Mai',
    'Juin',
    'Juillet',
    'Août',
    'Septembre',
    'Octobre',
    'Novembre',
    'Décembre'
  ];


  const DOT_COLORS = {
    bac: '#1B7A3E',
    culture: '#F2B705',
    sport: '#C0392B',
    admin: '#0a6899',
    vie: '#5a3fa0'
  };


  /* ----------------------------------------------------------
     Données événements — format YYYY-MM-DD
     ---------------------------------------------------------- */

  const events = {

    '2026-01-06': [
      {
        name: 'Rentrée scolaire 2025-2026',
        time: '07h00',
        type: 'admin',
        desc: 'Accueil officiel de la 13e promotion du LIDD. Rassemblement général, levée des couleurs et discours du proviseur.'
      }
    ],

    '2026-01-12': [
      {
        name: 'Distribution traiteur — janvier',
        time: '09h00',
        type: 'admin',
        desc: 'Distribution mensuelle du service traiteur : alimentation, produits d\'hygiène et produits de première nécessité.'
      }
    ],

    '2026-02-22': [
      {
        name: 'Sortie pédagogique — Aéroport',
        time: '08h00',
        type: 'vie',
        desc: 'Visite de l\'aéroport de Djambala pour les élèves de Seconde. Départ en Hiace depuis le campus.'
      }
    ],

    '2026-03-10': [
      {
        name: 'Examens du 2e trimestre — Séries A',
        time: '07h30',
        type: 'bac',
        desc: 'Début des compositions du deuxième trimestre pour les Terminales A. Durée : 3 jours.'
      }
    ],

    '2026-03-12': [
      {
        name: 'Examens du 2e trimestre — Séries C & D',
        time: '07h30',
        type: 'bac',
        desc: 'Début des compositions du deuxième trimestre pour les Terminales C et D.'
      }
    ],

    '2026-03-14': [
      {
        name: 'Jeux ONSSU 2026',
        time: 'Journée entière',
        type: 'sport',
        desc: 'Participation du LIDD aux Jeux de l\'Office National du Sport Scolaire et Universitaire. Déplacement en Hiace.'
      }
    ],

    '2026-03-20': [
      {
        name: 'Conseil de classe — 2e trimestre',
        time: '14h00',
        type: 'admin',
        desc: 'Délibération du conseil de classe du 2e trimestre pour toutes les classes.'
      }
    ],

    '2026-04-15': [
      {
        name: 'Sortie Abala Ndolo',
        time: '08h00',
        type: 'vie',
        desc: 'Visite culturelle et géographique d\'Abala Ndolo. Sortie pédagogique annuelle pour les Premières.'
      }
    ],

    '2026-05-01': [
      {
        name: 'Publication note d\'admission 2026-2027',
        time: 'Officiel',
        type: 'admin',
        desc: 'Publication de la note de service sur les conditions d\'admission pour l\'année scolaire 2026-2027.'
      }
    ],

    '2026-05-20': [

      {
        name: 'Épreuves anticipées Bac — Séries A',
        time: '07h30',
        type: 'bac',
        desc: 'Épreuves anticipées du Baccalauréat pour les élèves de Première A.'
      },

      {
        name: 'Grand ménage de fin d\'année',
        time: 'Dimanche matin',
        type: 'vie',
        desc: 'Grand nettoyage collectif du campus : dortoirs, salles de classe, espaces extérieurs.'
      }

    ],

    '2026-06-01': [
      {
        name: 'Début des épreuves du Baccalauréat 2026',
        time: '07h30',
        type: 'bac',
        desc: 'Début officiel des épreuves du Baccalauréat général, session 2026. Toutes séries confondues.'
      }
    ],

    '2026-06-20': [
      {
        name: 'Résultats Baccalauréat 2026',
        time: 'À définir',
        type: 'bac',
        desc: 'Publication des résultats du Baccalauréat 2026. Taux de réussite : 100 %.'
      }
    ],

    '2026-06-28': [
      {
        name: 'Cérémonie de fin d\'année',
        time: '10h00',
        type: 'culture',
        desc: 'Cérémonie officielle de fin d\'année scolaire 2025-2026. Remise des attestations et félicitations du proviseur.'
      }
    ],

    '2026-12-31': [
      {
        name: 'Soirée culturelle du 31 décembre',
        time: '20h00',
        type: 'culture',
        desc: 'Grande soirée culturelle annuelle du LIDD. Défilés, chant choral, clubs en représentation. Moment phare de la vie du lycée.'
      }
    ]

  };


  /* ----------------------------------------------------------
     État calendrier
     ---------------------------------------------------------- */

  let currentYear = 2026;

  let currentMonth = 5;

  let selectedDay = null;


  /* ----------------------------------------------------------
     Références DOM
     ---------------------------------------------------------- */

  const grid =
    document.getElementById('calGrid');

  const label =
    document.getElementById('calMonthLabel');

  const panel =
    document.getElementById('calPanelContent');

  const today =
    new Date();


  /*
   * Si la structure calendrier n'existe pas,
   * ne pas empêcher le reste de la page de fonctionner.
   */
  if (!grid || !label || !panel) {
    return;
  }


  /* ==========================================================
     RENDU DU CALENDRIER
     ========================================================== */

  function renderCal() {

    grid.innerHTML = '';

    label.textContent =
      `${MOIS[currentMonth]} ${currentYear}`;


    const firstDay =
      new Date(
        currentYear,
        currentMonth,
        1
      ).getDay();


    const offset =
      firstDay === 0
        ? 6
        : firstDay - 1;


    const daysInMonth =
      new Date(
        currentYear,
        currentMonth + 1,
        0
      ).getDate();


    /* --------------------------------------------------------
       Jours vides avant le premier jour
       -------------------------------------------------------- */

    for (let i = 0; i < offset; i++) {

      const d =
        document.createElement('div');

      d.className =
        'cal-day empty';

      grid.appendChild(d);
    }


    /* --------------------------------------------------------
       Jours du mois
       -------------------------------------------------------- */

    for (
      let day = 1;
      day <= daysInMonth;
      day++
    ) {

      const d =
        document.createElement('div');

      d.className =
        'cal-day';

      d.textContent =
        day;


      const key =
        `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;


      const isToday =
        day === today.getDate() &&
        currentMonth === today.getMonth() &&
        currentYear === today.getFullYear();


      if (isToday) {
        d.classList.add('today');
      }


      /* ------------------------------------------------------
         Jour contenant des événements
         ------------------------------------------------------ */

      if (events[key]) {

        d.classList.add('has-event');


        const dotWrap =
          document.createElement('div');

        dotWrap.className =
          'cal-event-dot';


        const types =
          [
            ...new Set(
              events[key].map(event => event.type)
            )
          ].slice(0, 3);


        types.forEach(type => {

          const dot =
            document.createElement('div');

          dot.className =
            'cal-dot';

          dot.style.background =
            DOT_COLORS[type] || '#999';

          dotWrap.appendChild(dot);

        });


        d.appendChild(dotWrap);


        d.addEventListener(
          'click',
          () => {

            document
              .querySelectorAll('.cal-day.selected')
              .forEach(
                element => {
                  element.classList.remove('selected');
                }
              );


            d.classList.add('selected');


            selectedDay =
              key;


            showEvents(
              key,
              day
            );
          }
        );
      }


      if (selectedDay === key) {
        d.classList.add('selected');
      }


      grid.appendChild(d);
    }

  }


  /* ==========================================================
     AFFICHAGE DES ÉVÉNEMENTS
     ========================================================== */

  const MOIS_COURT = [
    'jan.',
    'fév.',
    'mar.',
    'avr.',
    'mai',
    'juin',
    'juil.',
    'août',
    'sep.',
    'oct.',
    'nov.',
    'déc.'
  ];


  function showEvents(key, day) {

    const [
      year,
      month,
      dayNumber
    ] = key.split('-');


    const dateLabel =
      `${parseInt(dayNumber)} ${MOIS_COURT[parseInt(month) - 1]} ${year}`;


    const evts =
      events[key];


    let html =
      `<p class="cal-selected-date">${dateLabel}</p><div class="cal-event-list">`;


    evts.forEach(event => {

      html += `
        <div class="cal-event-entry type-${event.type}">
          <p class="cal-event-name">
            ${event.name}
          </p>

          <p class="cal-event-time">
            <i class="fa-regular fa-clock"></i>
            ${event.time}
          </p>

          <p class="cal-event-desc">
            ${event.desc}
          </p>
        </div>
      `;

    });


    html +=
      '</div>';


    panel.innerHTML =
      html;
  }


  /* ==========================================================
     MOIS PRÉCÉDENT
     ========================================================== */

  const calPrev =
    document.getElementById('calPrev');


  if (calPrev) {

    calPrev.addEventListener(
      'click',
      () => {

        currentMonth--;


        if (currentMonth < 0) {

          currentMonth = 11;

          currentYear--;

        }


        selectedDay = null;


        panel.innerHTML = `
          <div class="cal-event-empty">
            <i class="fa-regular fa-calendar-xmark"></i>
            <p>Sélectionnez une date.</p>
          </div>
        `;


        renderCal();

      }
    );
  }


  /* ==========================================================
     MOIS SUIVANT
     ========================================================== */

  const calNext =
    document.getElementById('calNext');


  if (calNext) {

    calNext.addEventListener(
      'click',
      () => {

        currentMonth++;


        if (currentMonth > 11) {

          currentMonth = 0;

          currentYear++;

        }


        selectedDay = null;


        panel.innerHTML = `
          <div class="cal-event-empty">
            <i class="fa-regular fa-calendar-xmark"></i>
            <p>Sélectionnez une date.</p>
          </div>
        `;


        renderCal();

      }
    );
  }


  /* ----------------------------------------------------------
     Premier rendu
     ---------------------------------------------------------- */

  renderCal();

})();


/* ============================================================
   REVEAL / ANIMATIONS AU SCROLL
   ============================================================ */

(function() {

  const els =
    document.querySelectorAll('.reveal');


  /*
   * Si le navigateur ne supporte pas IntersectionObserver,
   * afficher simplement les éléments afin que le contenu
   * reste accessible.
   */
  if (!('IntersectionObserver' in window)) {

    els.forEach(element => {
      element.classList.add('visible');
    });

    return;
  }


  const obs =
    new IntersectionObserver(
      entries => {

        entries.forEach(entry => {

          if (entry.isIntersecting) {

            entry.target.classList.add(
              'visible'
            );

            obs.unobserve(
              entry.target
            );

          }

        });

      },
      {
        threshold: 0.12
      }
    );


  els.forEach(element => {
    obs.observe(element);
  });

})();