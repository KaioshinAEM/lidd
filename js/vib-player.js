/* ============================================================
   VIB PLAYER — Moteur vidéo unique
   LIDD — Lycée Inter-Départemental de Djambala
   ============================================================

   Rôle :
   - Détecter le type de média (youtube / local-video / video legacy)
   - Construire le bon lecteur (iframe YouTube ou <video> natif)
   - Fonctionner à l'identique sur article.html ET actualites.html

   Ce fichier ne connaît rien des données des articles.
   Il reçoit juste un objet "media" et un objet "config" qui
   décrit où se trouvent les éléments DOM de la lightbox sur
   la page courante (les IDs restent ceux déjà en place dans
   chaque page, rien n'est renommé dans le HTML existant).

   Utilisation :

     const player = VIBPlayer.create({
       lightboxId: 'videoLightbox',
       playerId:   'vlbPlayer',
       closeId:    'vlbClose'
     });

     player.open(media);
     player.close();

   ============================================================ */

(function (global) {
  'use strict';

  function createInstance(config) {
    const lightbox = document.getElementById(config.lightboxId);
    const playerEl = document.getElementById(config.playerId);
    const closeEl = config.closeId
      ? document.getElementById(config.closeId)
      : null;

    if (!lightbox || !playerEl) {
      console.error(
        '[VIBPlayer] Conteneur introuvable.',
        config
      );
      return null;
    }

    /* ==========================================================
       NETTOYAGE DU LECTEUR
       ========================================================== */

    function destroy() {
      playerEl.innerHTML = '';
    }

    /* ==========================================================
       FERMETURE
       ========================================================== */

    function close() {
      lightbox.classList.remove('open');

      if (lightbox.hasAttribute('aria-hidden')) {
        lightbox.setAttribute('aria-hidden', 'true');
      }

      destroy();

      document.body.style.overflow = '';
    }

    /* ==========================================================
       EXTRACTION D'UN ID YOUTUBE
       Supporte : /embed/ID, watch?v=ID, youtu.be/ID, /shorts/ID
       ========================================================== */

    function extractYouTubeId(rawUrl) {
      if (!rawUrl) return '';

      const src = String(rawUrl);

      const embedMatch = src.match(/youtube\.com\/embed\/([^?&#/]+)/i);
      const watchMatch = src.match(/youtube\.com\/watch\?v=([^&#]+)/i);
      const shortMatch = src.match(/youtu\.be\/([^?&#/]+)/i);
      const shortsMatch = src.match(/youtube\.com\/shorts\/([^?&#/]+)/i);

      return (
        embedMatch?.[1] ||
        watchMatch?.[1] ||
        shortMatch?.[1] ||
        shortsMatch?.[1] ||
        ''
      );
    }

    /* ==========================================================
       CONSTRUCTION DE L'URL D'EMBED YOUTUBE

       Correction clé par rapport à l'ancien code :
       ajout du paramètre "origin", requis par YouTube pour
       valider correctement le domaine qui héberge le lecteur
       dans un contexte d'intégration strict.
       ========================================================== */

    function buildYouTubeEmbedUrl(media) {
      if (!media) return '';

      let youtubeId = media.youtubeId || '';

      if (!youtubeId && media.src) {
        youtubeId = extractYouTubeId(media.src);
      }

      if (!youtubeId && media.url) {
        youtubeId = extractYouTubeId(media.url);
      }

      if (!youtubeId) return '';

      const params = new URLSearchParams({
        autoplay: '1',
        playsinline: '1',
        rel: '0'
      });

      /*
       * Le paramètre origin doit correspondre exactement au
       * protocole + domaine (+ port) qui sert la page.
       * Absent en file:// (aucune origine valide), présent
       * automatiquement dès que la page est servie en http(s).
       */
      if (
        typeof window !== 'undefined' &&
        window.location &&
        window.location.origin &&
        window.location.origin !== 'null'
      ) {
        params.set('origin', window.location.origin);
      }

      return `https://www.youtube.com/embed/${encodeURIComponent(
        youtubeId
      )}?${params.toString()}`;
    }

    /* ==========================================================
       CRÉATION DU LECTEUR YOUTUBE
       ========================================================== */

    function createYouTubePlayer(media) {
      const src = buildYouTubeEmbedUrl(media);

      if (!src) {
        console.error(
          '[VIBPlayer] Impossible de construire l\'URL YouTube.',
          media
        );
        return null;
      }

      const iframe = document.createElement('iframe');

      iframe.src = src;
      iframe.title = media.title || 'Vidéo YouTube — LIDD';

      iframe.setAttribute(
        'allow',
        'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
      );
      iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      iframe.setAttribute('allowfullscreen', '');
      iframe.setAttribute('frameborder', '0');
      iframe.setAttribute('loading', 'eager');

      /*
       * Classe générique + classe spécifique à la page (si fournie),
       * pour rester compatible avec le CSS déjà en place
       * (.vlb-youtube-frame sur article, .avlb-youtube-frame sur actualités).
       */
      iframe.className = [
        'vib-youtube-frame',
        config.youtubeFrameClass
      ]
        .filter(Boolean)
        .join(' ');

      return iframe;
    }

    /* ==========================================================
       CRÉATION DU LECTEUR VIDÉO LOCALE
       ========================================================== */

    function createLocalVideoPlayer(media) {
      if (!media || !media.src) {
        console.error('[VIBPlayer] Source vidéo locale manquante.', media);
        return null;
      }

      const video = document.createElement('video');

      video.className = [
        'vib-local-video',
        config.localVideoClass
      ]
        .filter(Boolean)
        .join(' ');

      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.setAttribute('playsinline', '');

      const source = document.createElement('source');
      source.src = media.src;
      source.type = media.mimeType || 'video/mp4';
      video.appendChild(source);

      video.appendChild(
        document.createTextNode(
          'Votre navigateur ne prend pas en charge la lecture vidéo.'
        )
      );

      return video;
    }

    /* ==========================================================
       DÉTECTION DU TYPE ET OUVERTURE
       ========================================================== */

    function resolveIsYouTube(media) {
      if (media.type === 'youtube') return true;
      if (media.type === 'local-video') return false;

      /* Compatibilité avec l'ancien type "video" */
      return Boolean(
        media.youtubeId ||
        String(media.src || '').includes('youtube.com') ||
        String(media.src || '').includes('youtu.be') ||
        String(media.url || '').includes('youtube.com') ||
        String(media.url || '').includes('youtu.be')
      );
    }

    function open(mediaInput) {
      /*
       * Compatibilité : accepte soit un objet media complet,
       * soit directement une URL YouTube en chaîne de caractères.
       */
      let media = mediaInput;

      if (typeof mediaInput === 'string') {
        const input = mediaInput.trim();

        if (input.includes('youtube.com') || input.includes('youtu.be')) {
          media = {
            type: 'youtube',
            src: input,
            youtubeId: extractYouTubeId(input)
          };
        } else {
          media = {
            type: 'local-video',
            src: input
          };
        }
      }

      if (!media || typeof media !== 'object') {
        console.error('[VIBPlayer] Média vidéo invalide.', media);
        return;
      }

      destroy();

      const isYouTube = resolveIsYouTube(media);
      const player = isYouTube
        ? createYouTubePlayer(media)
        : createLocalVideoPlayer(media);

      if (!player) return;

      playerEl.appendChild(player);

      lightbox.classList.add('open');

      if (lightbox.hasAttribute('aria-hidden')) {
        lightbox.setAttribute('aria-hidden', 'false');
      }

      document.body.style.overflow = 'hidden';

      if (!isYouTube && player.tagName === 'VIDEO') {
        const playPromise = player.play();

        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            /* Autoplay bloqué par le navigateur : les contrôles restent disponibles. */
          });
        }
      }
    }

    /* ==========================================================
       ÉVÉNEMENTS DE FERMETURE (fond + bouton + Échap)
       ========================================================== */

    if (closeEl) {
      closeEl.addEventListener('click', close);
    }

    lightbox.addEventListener('click', e => {
      if (e.target === lightbox) close();
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && lightbox.classList.contains('open')) {
        close();
      }
    });

    return {
      open,
      close,
      destroy
    };
  }

  global.VIBPlayer = {
    create: createInstance
  };

})(window);
