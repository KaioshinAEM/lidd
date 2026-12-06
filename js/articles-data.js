var __liddImg = window.__liddImg || (window.__liddImg = function (p) { return (location.pathname.indexOf('/pages/') !== -1 ? '../' : '') + 'assets/images/' + p; });
/* ============================================================
   articles-data.js
   SOURCE UNIQUE DE VÉRITÉ pour tous les articles du LIDD.
   LIDD -- Lycee Inter-Departemental de Djambala

   Ce fichier est chargé sur TOUTES les pages qui affichent
   des actualités : index.html, actualites.html, article.html.

   Écrire un article ici le fait apparaître automatiquement :
   - sur la page d'accueil (slider des actualités récentes)
   - sur la page actualités (À la une + grille des cartes)
   - sur sa propre page article.html?id=...
   ============================================================ */

/*
   Pour ajouter un article :
   1. Ajouter une entrée dans l'objet ARTICLES ci-dessous
   2. Lier vers article.html?id=mon-slug depuis actualites.html

   Chaque article a :
   - id
   - cat
   - catLabel
   - catIcon
   - date
   - auteur
   - titre
   - chapeau
   - media
   - corps
   - related

   Types de media :
   - image
   - youtube
   - local-video

   Structure YouTube :
   media: {
     type: 'youtube',
     youtubeId: 'VIDEO_ID',
     src: 'URL_EMBED_LEGACY_OPTIONNELLE',
     thumb: '...',
     caption: '...'
   }

   Structure vidéo locale :
   media: {
     type: 'local-video',
     src: '../videos/ma-video.mp4',
     mimeType: 'video/mp4',
     thumb: '...',
     caption: '...'
   }

   Le champ src YouTube est conservé dans les données existantes
   pour ne supprimer aucune information déjà présente.
*/

const ARTICLES = {
  'bac-2026-100-pourcent': {
    id: 'bac-2026-100-pourcent',
    cat: 'cat-bac',
    catLabel: 'Baccalauréat',
    catIcon: 'fa-graduation-cap',
    date: '20 juin 2026',
    auteur: 'Administration du LIDD',
    titre: 'Baccalauréat 2026 : le LIDD maintient son taux de réussite de 100 %',
    chapeau: 'Pour la dixième fois en onze sessions, l\'ensemble des candidats du Lycée Inter-Départemental de Djambala ont décroché leur Baccalauréat. Une performance qui confirme la réputation d\'excellence de l\'établissement à l\'échelle nationale.',
    media: {
      type: 'image',
      src: __liddImg('actus/resultats-bac.jpg'),
      caption: 'Les candidats du LIDD lors de la session du Baccalauréat 2026.'
    },
    corps: `
      <p>Le jury du Baccalauréat général de la République du Congo a délibéré, et les résultats sont sans appel pour le Lycée Inter-Départemental de Djambala : <strong>100 % de réussite</strong> pour la session 2026, soit la dixième fois sur onze sessions depuis la première promotion diplômée en 2016.</p>

      <h2>Une performance qui s'inscrit dans la durée</h2>
      <p>Depuis sa première promotion de bacheliers en 2016, le LIDD a bâti une réputation d'excellence qui ne se dément pas. Seule l'année 2023 a vu un léger recul à 95 %, mais l'établissement a immédiatement rebondi l'année suivante pour retrouver son niveau habituel.</p>

      <blockquote>« Cette réussite est celle des élèves, de leurs familles et de l'ensemble du corps enseignant. C'est la preuve que notre méthode — rigueur, discipline et encadrement — porte ses fruits. »</blockquote>

      <p style="text-align:right;font-size:0.82rem;color:var(--gris-l);margin-top:-14px;margin-bottom:22px;">— Jean Adélard Mpaka, Proviseur du LIDD</p>

      <h2>Les séries les mieux représentées</h2>
      <p>La série D reste la plus représentée au LIDD, suivie de la série A et de la série C. Les mentions Très Bien ont été décrochées par plusieurs élèves, dont les meilleurs de chaque série figureront dans le palmarès officiel publié prochainement.</p>

      <img src="${__liddImg('piliers/excellence-academique.jpg')}" alt="Élèves du LIDD" />
      <p class="img-caption">Les élèves de Terminale 2026, lors de leur dernier rassemblement avant les épreuves.</p>

      <h2>Une 13e promotion en route</h2>
      <p>Pendant que les Terminales 2026 célébraient leurs résultats, la 13e promotion du LIDD — actuellement en Seconde — préparait déjà sa rentrée en Première. Le cycle continue, porteur des mêmes ambitions et des mêmes exigences.</p>
    `,
    related: [
      'soiree-31-dec-2025',
      'jeux-onssu-2026',
      'rentree-2025-2026'
    ]
  },

  'soiree-31-dec-2025': {
    id: 'soiree-31-dec-2025',
    cat: 'cat-culture',
    catLabel: 'Culture',
    catIcon: 'fa-star',
    date: '31 décembre 2025',
    auteur: 'Rédaction LIDD',
    titre: 'Soirée du 31 décembre : une édition mémorable pour la 12e promotion',
    chapeau: 'Défilés, chant choral et performances des clubs ont marqué une soirée qui restera dans la mémoire collective du lycée.',
    media: {
      type: 'image',
      src: __liddImg('actus/featured-31-decembre.jpg'),
      caption: 'La soirée culturelle du 31 décembre 2025 au LIDD.'
    },
    corps: `
      <p>Chaque 31 décembre, le LIDD vit l'un de ses moments les plus intenses. La soirée culturelle annuelle est bien plus qu'un simple spectacle : c'est le rite de passage qui marque la fin d'une année scolaire et célèbre la vie commune qui s'est tissée entre les élèves, quelle que soit leur origine.</p>

      <h2>Un programme riche et varié</h2>
      <p>L'édition 2025 a réuni l'ensemble des clubs du lycée dans une programmation dense : le club chant choral a ouvert la soirée avec le chant traditionnel du LIDD, avant que les clubs danse, théâtre et langues ne prennent tour à tour la scène.</p>

      <blockquote>« Cette soirée, c'est nous. Chaque promotion y laisse sa marque. »</blockquote>

      <h2>La 12e promotion à l'honneur</h2>
      <p>La 12e promotion, qui sera en Terminale lors de l'année scolaire 2025-2026, a été particulièrement mise à l'honneur. Un défilé en uniforme, suivi d'un discours du délégué de classe, a clôturé la soirée dans l'émotion.</p>
    `,
    related: [
      'bac-2026-100-pourcent',
      'jeux-onssu-2026'
    ]
  },

  'jeux-onssu-2026': {
    id: 'jeux-onssu-2026',
    cat: 'cat-sport',
    catLabel: 'Sport',
    catIcon: 'fa-medal',
    date: '14 mars 2026',
    auteur: 'Rédaction LIDD',
    titre: 'Jeux ONSSU 2026 : le LIDD représente le département des Plateaux',
    chapeau: 'Une délégation d\'élèves a participé aux jeux inter-établissements de l\'ONSSU, portant haut les couleurs du lycée.',

    /*
     * Nouveau modèle YouTube.
     *
     * Le src existant est volontairement conservé pour ne perdre
     * aucune information de l'ancien CMS.
     */
    media: {
      type: 'youtube',
      src: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      thumb: __liddImg('sport/football-terrain.jpg'),
      caption: 'Reportage vidéo sur la participation du LIDD aux jeux ONSSU 2026.',
      youtubeId: 'dQw4w9WgXcQ'
    },

    corps: `
      <p>Le Lycée Inter-Départemental de Djambala a participé aux Jeux de l'Office National du Sport Scolaire et Universitaire (ONSSU) 2026, représentant le département des Plateaux dans plusieurs disciplines sportives.</p>

      <h2>Des disciplines représentées</h2>
      <p>Le LIDD a engagé des équipes en football, handball et athlétisme. Les élèves se sont préparés pendant plusieurs semaines lors des séances sportives du mardi et du jeudi, encadrés par les enseignants d'EPS.</p>

      <h2>Un déplacement en Hiace</h2>
      <p>La délégation a été transportée grâce à la Hiace institutionnelle du lycée, assurant un déplacement sécurisé et organisé. Un encadrement administratif et pédagogique a accompagné les élèves tout au long de la compétition.</p>

      <blockquote>« Participer aux ONSSU, c'est représenter notre lycée mais aussi notre département. C'est une fierté pour toute la communauté du LIDD. »</blockquote>
    `,

    related: [
      'bac-2026-100-pourcent',
      'soiree-31-dec-2025'
    ]
  },

  'rentree-2025-2026': {
    id: 'rentree-2025-2026',
    cat: 'cat-admin',
    catLabel: 'Administratif',
    catIcon: 'fa-landmark',
    date: '6 janvier 2026',
    auteur: 'Administration du LIDD',
    titre: 'Rentrée 2025-2026 : accueil de la 13e promotion du LIDD',
    chapeau: 'La treizième promotion du lycée a pris ses quartiers en janvier 2026, perpétuant la tradition de brassage national de l\'établissement.',
    media: {
      type: 'image',
      src: __liddImg('vie-scolaire/rassemblement.jpg'),
      caption: 'Le campus du LIDD lors de la rentrée scolaire 2025-2026.'
    },
    corps: `
      <p>Le 6 janvier 2026, le Lycée Inter-Départemental de Djambala a accueilli sa 13e promotion. Comme chaque année depuis 2014, des élèves venus de tous les départements de la République du Congo ont rejoint le campus du quartier Talangaï pour y commencer leur parcours au sein de l'un des établissements secondaires les plus sélectifs du pays.</p>

      <h2>Un accueil structuré</h2>
      <p>La cérémonie de rentrée a été présidée par le proviseur Jean Adélard Mpaka, en présence du corps enseignant et de l'équipe administrative. Les nouveaux élèves ont été accueillis dans la salle polyvalente, avant la traditionnelle visite du campus et la remise des attributions d'internat.</p>

      <h2>13 promotions, une mémoire</h2>
      <p>Avec l'arrivée de cette 13e promotion, le LIDD confirme son rôle dans la formation de l'élite secondaire nationale. Les promotions 12 (actuellement en Première) et 13 (en Seconde) représentent ensemble la relève d'un établissement dont la devise — Travail, Discipline, Réussite — reste plus vivante que jamais.</p>
    `,
    related: [
      'bac-2026-100-pourcent',
      'soiree-31-dec-2025'
    ]
  }
};


/* ============================================================
   ARTICLES LIÉS — RÉSUMÉ COURT POUR LA GRILLE
   ============================================================ */

const RELATED_IMGS = {
  'bac-2026-100-pourcent':
    __liddImg('actus/resultats-bac.jpg'),

  'soiree-31-dec-2025':
    __liddImg('actus/featured-31-decembre.jpg'),

  'jeux-onssu-2026':
    __liddImg('sport/football-terrain.jpg'),

  'rentree-2025-2026':
    __liddImg('vie-scolaire/rassemblement.jpg')
};
