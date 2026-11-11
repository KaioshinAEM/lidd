/* ============================================================
   contact.js
   Scripts extraits de contact.html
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

    /* ---- MOTIF BUTTONS ---- */
    const motifBtns = document.querySelectorAll('.motif-btn');
    const motifVal  = document.getElementById('motifVal');
    const deptGroup = document.getElementById('deptGroup');
    motifBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        motifBtns.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        motifVal.value = btn.dataset.motif;
        deptGroup.style.display = btn.dataset.motif === 'admission' ? 'block' : 'none';
      });
    });

    /* ---- FORMULAIRE (simulation envoi) ---- */
    document.getElementById('formSubmitBtn').addEventListener('click', () => {
      const nom     = document.getElementById('inputNom').value.trim();
      const prenom  = document.getElementById('inputPrenom').value.trim();
      const email   = document.getElementById('inputEmail').value.trim();
      const message = document.getElementById('inputMessage').value.trim();
      const motif   = motifVal.value;

      if (!nom || !prenom || !email || !message || !motif) {
        const missing = [];
        if (!motif)   missing.push('le motif de contact');
        if (!nom)     missing.push('votre nom');
        if (!prenom)  missing.push('votre prénom');
        if (!email)   missing.push('votre email');
        if (!message) missing.push('votre message');
        alert('Merci de renseigner : ' + missing.join(', ') + '.');
        return;
      }

      /* Simulation envoi — remplacer par un vrai endpoint (Formspree, Netlify Forms, etc.) */
      document.getElementById('contactFormEl').style.display = 'none';
      document.getElementById('formSuccess').classList.add('visible');
    });

    /* ---- REVEAL ---- */
    (function() {
      const els = document.querySelectorAll('.reveal');
      const obs = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
      }, { threshold: 0.12 });
      els.forEach(el => obs.observe(el));
    })();
  
