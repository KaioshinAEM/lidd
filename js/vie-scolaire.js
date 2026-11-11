/* ============================================================
   vie-scolaire.js
   Scripts extraits de vie-scolaire.html
   LIDD -- Lycee Inter-Departemental de Djambala
   ============================================================ */

    /* ---- NAVBAR ---- */
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => { navbar.classList.toggle('scrolled', window.scrollY > 60); });

    /* ---- BURGER ---- */
    const burger = document.getElementById('burger');
    const mobileNav = document.getElementById('mobile-nav');
    const navOverlay = document.getElementById('nav-overlay');
    const mobileNavClose = document.getElementById('mobileNavClose');
    function openMenu() { burger.classList.add('open'); mobileNav.classList.add('open'); navOverlay.classList.add('open'); document.body.style.overflow='hidden'; document.documentElement.style.overflow='hidden'; }
    function closeMenu() { burger.classList.remove('open'); mobileNav.classList.remove('open'); navOverlay.classList.remove('open'); document.body.style.overflow=''; document.documentElement.style.overflow=''; }
    burger.addEventListener('click', () => { mobileNav.classList.contains('open') ? closeMenu() : openMenu(); });
    navOverlay.addEventListener('click', closeMenu);
    mobileNavClose.addEventListener('click', closeMenu);
    mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));

    /* ---- SPORT SLIDER ---- */
    (function() {
      const track = document.getElementById('sportTrack');
      const dots = document.querySelectorAll('.sport-dot');
      let cur = 0, timer;
      function goTo(i) {
        cur = (i + 3) % 3;
        track.style.transform = `translateX(-${cur * 100}%)`;
        dots.forEach((d,idx) => d.classList.toggle('active', idx === cur));
      }
      document.getElementById('sportPrev').addEventListener('click', () => { clearInterval(timer); goTo(cur - 1); start(); });
      document.getElementById('sportNext').addEventListener('click', () => { clearInterval(timer); goTo(cur + 1); start(); });
      dots.forEach((d, i) => d.addEventListener('click', () => { clearInterval(timer); goTo(i); start(); }));
      function start() { timer = setInterval(() => goTo(cur + 1), 4500); }
      start();
    })();

    /* ---- SOIRÉE CAROUSEL ---- */
    (function() {
      const track = document.getElementById('soireeTrack');
      const dots = document.querySelectorAll('.soiree-carousel-dot');
      let cur = 0;
      function goTo(i) {
        cur = (i + 3) % 3;
        track.style.transform = `translateX(-${cur * 100}%)`;
        dots.forEach((d,idx) => d.classList.toggle('active', idx === cur));
      }
      dots.forEach((d,i) => d.addEventListener('click', () => goTo(i)));
      setInterval(() => goTo(cur + 1), 5000);
    })();

    /* ---- GALERIE FILTER ---- */
    (function() {
      const filters = document.querySelectorAll('.galerie-filter');
      const items = document.querySelectorAll('.galerie-item');
      filters.forEach(f => {
        f.addEventListener('click', () => {
          filters.forEach(x => x.classList.remove('active'));
          f.classList.add('active');
          const cat = f.dataset.filter;
          items.forEach(item => {
            const match = cat === 'all' || item.dataset.cat === cat;
            item.classList.toggle('hidden', !match);
          });
        });
      });
    })();

    /* ---- LIGHTBOX ---- */
    (function() {
      const lb = document.getElementById('lightbox');
      const lbImg = document.getElementById('lightboxImg');
      const lbClose = document.getElementById('lightboxClose');
      const lbPrev = document.getElementById('lightboxPrev');
      const lbNext = document.getElementById('lightboxNext');
      let imgs = [], idx = 0;

      function buildList() {
        imgs = Array.from(document.querySelectorAll('.galerie-item:not(.hidden) img')).map(i => i.src);
      }
      function open(i) {
        buildList();
        idx = i;
        lbImg.src = imgs[idx];
        lb.classList.add('open');
        document.body.style.overflow = 'hidden';
      }
      function close() { lb.classList.remove('open'); document.body.style.overflow = ''; }
      function prev() { idx = (idx - 1 + imgs.length) % imgs.length; lbImg.src = imgs[idx]; }
      function next() { idx = (idx + 1) % imgs.length; lbImg.src = imgs[idx]; }

      document.querySelectorAll('.galerie-item').forEach((item, i) => {
        item.addEventListener('click', () => open(i));
      });
      lbClose.addEventListener('click', close);
      lbPrev.addEventListener('click', prev);
      lbNext.addEventListener('click', next);
      lb.addEventListener('click', e => { if (e.target === lb) close(); });
      document.addEventListener('keydown', e => {
        if (!lb.classList.contains('open')) return;
        if (e.key === 'Escape') close();
        if (e.key === 'ArrowLeft') prev();
        if (e.key === 'ArrowRight') next();
      });
    })();

    /* ---- SORTIES SLIDERS ---- */
    (function() {
      document.querySelectorAll('.sortie-slider').forEach(slider => {
        const track = slider.querySelector('.sortie-slider-track');
        const slides = slider.querySelectorAll('.sortie-slide');
        const total = slides.length;
        let cur = 0;
        function goTo(i) { cur = (i + total) % total; track.style.transform = `translateX(-${cur * 100}%)`; }
        slider.querySelector('.sp-prev').addEventListener('click', () => goTo(cur - 1));
        slider.querySelector('.sp-next').addEventListener('click', () => goTo(cur + 1));
        setInterval(() => goTo(cur + 1), 5000);
      });
    })();

    /* ---- REVEAL ---- */
    (function() {
      const els = document.querySelectorAll('.reveal');
      const obs = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
      }, { threshold: 0.12 });
      els.forEach(el => obs.observe(el));
    })();
  
