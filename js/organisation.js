/* ============================================================
   organisation.js
   Scripts extraits de organisation.html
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

    /* ---- ENSEIGNANTS FILTER ---- */
    document.querySelectorAll('.ens-filter').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.ens-filter').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const cat = btn.dataset.filter;
        document.querySelectorAll('.ens-card').forEach(card => {
          card.classList.toggle('hidden', cat !== 'all' && card.dataset.cat !== cat);
        });
      });
    });

    /* ---- REVEAL ---- */
    (function() {
      const els = document.querySelectorAll('.reveal');
      const obs = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
      }, { threshold: 0.12 });
      els.forEach(el => obs.observe(el));
    })();
  
