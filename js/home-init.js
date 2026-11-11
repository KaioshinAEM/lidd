    /*
     * Génère le slider "Actualités récentes" à partir de
     * ARTICLES, AVANT que index.js n'attache la navigation
     * (boutons, autoplay) sur les slides.
     */
    NewsRender.renderHomeSlider('actuSlides', {
      count: 3,
      articleBasePath: 'pages/article.html'
    });
