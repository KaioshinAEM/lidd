/* ============================================================
   etablissement.js
   Scripts extraits de etablissement.html
   LIDD -- Lycee Inter-Departemental de Djambala
   ============================================================ */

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

    /* ---- TIMELINE RAIL: highlight active point on scroll ---- */
    (function() {
      const rail = document.querySelector('.timeline-rail');
      const points = document.querySelectorAll('.rail-point');
      if (!rail || !points.length) return;

      function updateActive() {
        const railRect = rail.getBoundingClientRect();
        const center = railRect.left + railRect.width / 2;
        let closest = null, closestDist = Infinity;
        points.forEach(p => {
          const r = p.getBoundingClientRect();
          const pc = r.left + r.width / 2;
          const dist = Math.abs(pc - center);
          if (dist < closestDist) { closestDist = dist; closest = p; }
        });
        points.forEach(p => p.classList.toggle('is-active', p === closest));
      }
      rail.addEventListener('scroll', updateActive, { passive: true });
      updateActive();
    })();

    /* ---- REVEAL ON SCROLL ---- */
    (function() {
      const els = document.querySelectorAll('.reveal');
      const obs = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
      }, { threshold: 0.12 });
      els.forEach(el => obs.observe(el));
    })();
  
