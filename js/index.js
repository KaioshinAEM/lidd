var __liddImg = window.__liddImg || (window.__liddImg = function (p) { return (location.pathname.indexOf('/pages/') !== -1 ? '../' : '') + 'assets/images/' + p; });
/* ============================================================
   index.js
   Scripts extraits de index.html
   LIDD -- Lycee Inter-Departemental de Djambala
   ============================================================ */

    /* ---- SPLASH ---- */
    (function() {
      if (sessionStorage.getItem('lidd_splashed')) {
        document.getElementById('splash').classList.add('hidden');
        return;
      }
      const pct = document.getElementById('jugglePct');
      let p = 0;
      const iv = setInterval(() => {
        p += Math.random() * 2.5 + 1;
        if (p >= 100) { p = 100; clearInterval(iv); }
        pct.textContent = Math.floor(p) + '%';
        if (p === 100) {
          setTimeout(() => {
            document.getElementById('splash').classList.add('hidden');
            sessionStorage.setItem('lidd_splashed', '1');
          }, 450);
        }
      }, 100);
    })();

    /* ---- NAVBAR scroll ---- */
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 60);
    });

    /* ---- BURGER / MOBILE NAV (with scroll lock) ---- */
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
    mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));

    /* ---- ACTU SLIDER ---- */
    (function() {
      const track = document.getElementById('actuSlides');
      if (!track) return;

      const slides = track.querySelectorAll('.actu-slide');
      let cur = 0;

      function goTo(i) {
        cur = (i + slides.length) % slides.length;
        track.style.transform = `translateX(-${cur * 100}%)`;
      }

      const actuPrevBtn = document.getElementById('actuPrev');
      const actuNextBtn = document.getElementById('actuNext');

      if (actuPrevBtn) actuPrevBtn.addEventListener('click', () => goTo(cur - 1));
      if (actuNextBtn) actuNextBtn.addEventListener('click', () => goTo(cur + 1));
      document.querySelectorAll('.actu-prev').forEach(b => b.addEventListener('click', () => goTo(cur - 1)));
      document.querySelectorAll('.actu-next').forEach(b => b.addEventListener('click', () => goTo(cur + 1)));

      if (slides.length) {
        setInterval(() => goTo(cur + 1), 6000);
      }
    })();

    /* ---- COUNTERS ---- */
    (function() {
      const counters = document.querySelectorAll('.counter');
      let done = false;
      function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

      counters.forEach(c => { if (+c.dataset.target > 2000) c.dataset.start = 1990; });

      function animate() {
        if (done) return;
        const section = document.getElementById('stats');
        const rect = section.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.9) {
          done = true;
          counters.forEach(c => {
            const target = +c.dataset.target;
            const start  = +c.dataset.start || 0;
            const dur    = 1800;
            const t0     = performance.now();
            function tick(now) {
              const frac = Math.min((now - t0) / dur, 1);
              c.textContent = Math.round(start + (target - start) * easeOut(frac));
              if (frac < 1) requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
          });
        }
      }
      window.addEventListener('scroll', animate, { passive: true });
      animate();
    })();

    /* ---- JOURNÉE: hover-driven image swap with fallback ---- */
    (function() {
      const items = document.querySelectorAll('.timeline-item');
      const layers = document.querySelectorAll('.journee-img-layer');
      const jicTime = document.getElementById('jicTime');
      const jicLabel = document.getElementById('jicLabel');
      const FALLBACK_IMG = __liddImg('hero/1.jpg');

      function activate(item) {
        const target = item.dataset.target;
        items.forEach(i => i.classList.remove('active'));
        item.classList.add('active');

        let matched = false;
        layers.forEach(layer => {
          const isMatch = layer.dataset.img === target;
          layer.classList.toggle('active', isMatch);
          if (isMatch) matched = true;
        });

        // Fallback: if no layer matches this moment, show a default image
        if (!matched) {
          layers.forEach(l => l.classList.remove('active'));
          let fallbackLayer = document.querySelector('.journee-img-layer[data-img="fallback"]');
          if (!fallbackLayer) {
            fallbackLayer = document.createElement('div');
            fallbackLayer.className = 'journee-img-layer';
            fallbackLayer.dataset.img = 'fallback';
            fallbackLayer.style.backgroundImage = `url('${FALLBACK_IMG}')`;
            item.closest('.journee-grid').querySelector('.journee-img-wrap').prepend(fallbackLayer);
          }
          fallbackLayer.classList.add('active');
        }

        jicTime.textContent = item.dataset.time;
        jicLabel.textContent = item.dataset.label;
      }

      items.forEach(item => {
        item.addEventListener('mouseenter', () => activate(item));
        item.addEventListener('click', () => activate(item));
        item.addEventListener('focus', () => activate(item));
      });
    })();

    /* ---- REVEAL ON SCROLL ---- */
    (function() {
      const els = document.querySelectorAll('.reveal');
      const obs = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
      }, { threshold: 0.12 });
      els.forEach(el => obs.observe(el));
    })();
  
