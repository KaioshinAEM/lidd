var __liddImg = window.__liddImg || (window.__liddImg = function (p) { return (location.pathname.indexOf('/pages/') !== -1 ? '../' : '') + 'assets/images/' + p; });
/* ============================================================
   academie.js
   Scripts extraits de academie.html
   LIDD -- Lycee Inter-Departemental de Djambala
   ============================================================ */

    /* ---- HISTOGRAMME PALMARÈS ---- */
    (function() {
      const data = [
        { year:'2016', lidd:100, nat:43 },
        { year:'2017', lidd:100, nat:42 },
        { year:'2018', lidd:100, nat:44 },
        { year:'2019', lidd:100, nat:43 },
        { year:'2020', lidd:100, nat:41 },
        { year:'2021', lidd:100, nat:45 },
        { year:'2022', lidd:100, nat:44 },
        { year:'2023', lidd:95,  nat:44 },
        { year:'2024', lidd:100, nat:46 },
        { year:'2025', lidd:100, nat:47 },
        { year:'2026', lidd:100, nat:null },
      ];
      const chart = document.getElementById('palmaresChart');
      if (!chart) return;
      const maxVal = 100;

      data.forEach(d => {
        const col = document.createElement('div');
        col.className = 'chart-col';

        const barWrap = document.createElement('div');
        barWrap.className = 'chart-bar-wrap';

        const bLidd = document.createElement('div');
        bLidd.className = 'chart-bar lidd';
        bLidd.style.height = '0px';
        bLidd.innerHTML = `<span class="chart-bar-val">${d.lidd}%</span>`;

        barWrap.appendChild(bLidd);

        if (d.nat !== null) {
          const bNat = document.createElement('div');
          bNat.className = 'chart-bar national';
          bNat.style.height = '0px';
          barWrap.appendChild(bNat);

          const obs = new IntersectionObserver(entries => {
            entries.forEach(en => {
              if (en.isIntersecting) {
                bLidd.style.transition = 'height 0.8s cubic-bezier(0.4,0,0.2,1)';
                bLidd.style.height = (d.lidd / maxVal * 220) + 'px';
                bNat.style.transition = 'height 0.8s cubic-bezier(0.4,0,0.2,1) 0.1s';
                bNat.style.height = (d.nat / maxVal * 220) + 'px';
                obs.disconnect();
              }
            });
          }, { threshold: 0.3 });
          obs.observe(chart);
        } else {
          const obs = new IntersectionObserver(entries => {
            entries.forEach(en => {
              if (en.isIntersecting) {
                bLidd.style.transition = 'height 0.8s cubic-bezier(0.4,0,0.2,1)';
                bLidd.style.height = (d.lidd / maxVal * 220) + 'px';
                obs.disconnect();
              }
            });
          }, { threshold: 0.3 });
          obs.observe(chart);
        }

        const label = document.createElement('div');
        label.className = 'chart-year';
        label.textContent = d.year + (d.year === '2026' ? '*' : '');

        col.appendChild(barWrap);
        col.appendChild(label);
        chart.appendChild(col);
      });
    })();

    /* ---- MEILLEURS PAR SÉRIE — CARDS ---- */
    (function() {
      const YEARS = ['2016','2017','2018','2019','2020','2021','2022','2023','2024','2025','2026'];
      const SERIES = ['A','C','D'];
      const SERIE_COLORS = { A:'#C0392B', C:'#1B7A3E', D:'#0a6899' };
      const SERIE_ICONS  = { A:'fa-feather', C:'fa-atom', D:'fa-seedling' };
      const PHOTOS = [__liddImg('logos/logo-lidd.png')];
      const data = {
        '2016':{
          A:{p1:{n:'Grâce Ondzé Malonga',m:'15,42 / 20'},p2:{n:'Divin Okemba Itoua',m:'14,88 / 20'}},
          C:{p1:{n:'Christoval Nganga Loubassou',m:'16,05 / 20'},p2:{n:'Béranger Mabiala Kimbembe',m:'15,20 / 20'}},
          D:{p1:{n:'Prisca Mouyabi Ngoulou',m:'15,77 / 20'},p2:{n:'Ornella Batantou Milandou',m:'14,95 / 20'}}
        },
        '2017':{
          A:{p1:{n:'Merveille Kimbembe Loussakou',m:'15,10 / 20'},p2:{n:'Josaphat Bikindou Mabiala',m:'14,72 / 20'}},
          C:{p1:{n:'Rayan Nkodia Malonga',m:'16,22 / 20'},p2:{n:'Dorcas Tchibinda Ngoma',m:'15,03 / 20'}},
          D:{p1:{n:'Fabrice Loemba Ossebi',m:'15,58 / 20'},p2:{n:'Chancelvie Poaty Bakekolo',m:'14,80 / 20'}}
        },
        '2018':{
          A:{p1:{n:'Bénie Moussavou Ngatsé',m:'15,65 / 20'},p2:{n:'Éric Samba Loufoua',m:'14,91 / 20'}},
          C:{p1:{n:'Ken Mabiala Nzoussi',m:'16,48 / 20'},p2:{n:'Josiane Kaya Bantsimba',m:'15,34 / 20'}},
          D:{p1:{n:'Glodie Ngoma Bakala',m:'15,92 / 20'},p2:{n:'Ulrich Batantou Loubassou',m:'15,01 / 20'}}
        },
        '2019':{
          A:{p1:{n:'Réolande Miakassissa Itoua',m:'15,30 / 20'},p2:{n:'Aymar Loufoua Kimbembe',m:'14,68 / 20'}},
          C:{p1:{n:'Divan Nzoussi Malonga',m:'16,10 / 20'},p2:{n:'Falone Ngoulou Batantou',m:'15,12 / 20'}},
          D:{p1:{n:'Christabelle Poaty Ngatsé',m:'15,84 / 20'},p2:{n:'Steve Bikindou Loemba',m:'14,97 / 20'}}
        },
        '2020':{
          A:{p1:{n:'Nadège Bakekolo Samba',m:'15,18 / 20'},p2:{n:'Wilfried Tchibinda Mouyabi',m:'14,55 / 20'}},
          C:{p1:{n:'Emerson Kaya Nkodia',m:'16,35 / 20'},p2:{n:'Prudence Loussakou Malonga',m:'15,26 / 20'}},
          D:{p1:{n:'Bethsaïda Ossebi Ngoma',m:'15,70 / 20'},p2:{n:'Judicaël Bantsimba Mabiala',m:'14,89 / 20'}}
        },
        '2021':{
          A:{p1:{n:'Sancta Loemba Poaty',m:'15,48 / 20'},p2:{n:'Kevin Ngatsé Bikindou',m:'14,79 / 20'}},
          C:{p1:{n:'Darelle Malonga Loufoua',m:'16,18 / 20'},p2:{n:'Yannick Batantou Kaya',m:'15,08 / 20'}},
          D:{p1:{n:'Merveilleuse Bakala Nzoussi',m:'15,63 / 20'},p2:{n:'Osée Ngoulou Tchibinda',m:'14,93 / 20'}}
        },
        '2022':{
          A:{p1:{n:'Excellente Samba Ngoma',m:'15,55 / 20'},p2:{n:'Rodrigue Kimbembe Poaty',m:'14,82 / 20'}},
          C:{p1:{n:'Ivan Nkodia Bantsimba',m:'16,40 / 20'},p2:{n:'Grâcia Loussakou Ossebi',m:'15,29 / 20'}},
          D:{p1:{n:'Bénédiction Malonga Bikindou',m:'15,87 / 20'},p2:{n:'Fresnel Mabiala Loemba',m:'15,02 / 20'}}
        },
        '2023':{
          A:{p1:{n:'Christ-Divin Ngatsé Batantou',m:'14,96 / 20'},p2:{n:'Loussiana Poaty Kaya',m:'14,41 / 20'}},
          C:{p1:{n:'Emmanuella Bakekolo Nzoussi',m:'16,02 / 20'},p2:{n:'Dave Tchibinda Malonga',m:'14,98 / 20'}},
          D:{p1:{n:'Rich Loufoua Ngoulou',m:'15,44 / 20'},p2:{n:'Précieuse Ossebi Samba',m:'14,60 / 20'}}
        },
        '2024':{
          A:{p1:{n:'Joëldie Belcharina Tebele',m:'16,16 / 20'},p2:{n:'Anzali Emmanuel Médellian',m:'14,90 / 20'}},
          C:{p1:{n:'Bruce Miguel Mayandza Moukandza',m:'16,30 / 20'},p2:{n:'Alliance Nkodia Loemba',m:'15,41 / 20'}},
          D:{p1:{n:'Divine Bantsimba Kimbembe',m:'15,95 / 20'},p2:{n:'Christoph Malonga Poaty',m:'15,06 / 20'}}
        },
        '2025':{
          A:{p1:{n:'Gloire Ngoma Bikindou',m:'15,72 / 20'},p2:{n:'Astrid Loussakou Batantou',m:'14,85 / 20'}},
          C:{p1:{n:'Nathan Kaya Malonga',m:'16,25 / 20'},p2:{n:'Émerveillée Ossebi Nzoussi',m:'15,17 / 20'}},
          D:{p1:{n:'Josuha Tchibinda Ngatsé',m:'15,80 / 20'},p2:{n:'Cindy Bakala Mabiala',m:'14,99 / 20'}}
        },
        '2026':{
          A:{p1:{n:'Rayane Poaty Loufoua',m:'15,60 / 20'},p2:{n:'Vanessa Ngoulou Samba',m:'14,77 / 20'}},
          C:{p1:{n:'Aristide Bikindou Nkodia',m:'16,12 / 20'},p2:{n:'Fara Malonga Bantsimba',m:'15,05 / 20'}},
          D:{p1:{n:'Louange Kimbembe Ossebi',m:'15,68 / 20'},p2:{n:'Yohan Loemba Kaya',m:'14,92 / 20'}}
        },
      };

      function makeCard(person, rank, serie, year, pi) {
        const ph = person.n.includes('*');
        const isGold = rank === 1;
        const col = SERIE_COLORS[serie];
        const rankHtml = isGold
          ? `<span class="mel-rank mel-gold-rank"><i class="fa-solid fa-trophy"></i> 1<sup>er</sup></span>`
          : `<span class="mel-rank mel-silver-rank"><i class="fa-solid fa-medal"></i> 2<sup>e</sup></span>`;
        return `
          <div class="mel-card ${ph ? 'mel-ph' : ''}">
            <div class="mel-card-stripe" style="background:${col}"></div>
            <div class="mel-card-inner">
              ${rankHtml}
              <div class="mel-serie" style="color:${col}"><i class="fa-solid ${SERIE_ICONS[serie]}"></i> Série ${serie}</div>
              <div class="mel-photo ${isGold ? 'mel-photo-gold' : 'mel-photo-silver'}" style="border-color:${col}22">
                ${ph ? `<div class="mel-ph-icon"><i class="fa-solid fa-user"></i></div>`
                     : `<img src="${PHOTOS[pi % PHOTOS.length]}" alt="${person.n}" loading="lazy" />`}
              </div>
              <p class="mel-name">${ph ? 'À compléter *' : person.n}</p>
              <div class="mel-avg ${person.m==='—'?'mel-avg-empty':''}">
                <i class="fa-solid fa-chart-line"></i>
                ${person.m==='—' ? '— / 20' : person.m}
              </div>
            </div>
          </div>`;
      }

      const panels = document.getElementById('meilleursPanels');
      const tabs   = document.querySelectorAll('.meilleurs-tab');
      let pi = 0;

      YEARS.forEach((year, yi) => {
        const panel = document.createElement('div');
        panel.className = 'meilleurs-panel';
        panel.dataset.year = year;
        if (yi > 0) panel.style.display = 'none';

        let html = `<div class="mel-year-label">${year} — Session du Baccalauréat</div><div class="mel-grid">`;
        SERIES.forEach(s => {
          html += makeCard(data[year][s].p1, 1, s, year, pi++);
          html += makeCard(data[year][s].p2, 2, s, year, pi++);
        });
        html += '</div>';
        panel.innerHTML = html;
        panels.appendChild(panel);
      });

      tabs.forEach(tab => {
        tab.addEventListener('click', () => {
          tabs.forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          document.querySelectorAll('.meilleurs-panel').forEach(p => {
            p.style.display = p.dataset.year === tab.dataset.year ? 'block' : 'none';
          });
        });
      });
    })();
  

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

    /* ---- SÉRIES TABS ---- */
    document.querySelectorAll('.serie-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.serie-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.serie-panel').forEach(p => p.classList.remove('active'));
        tab.classList.add('active');
        document.querySelector(`.serie-panel[data-panel="${tab.dataset.serie}"]`).classList.add('active');
      });
    });

    /* ---- EMPLOI DU TEMPS TABS ---- */
    document.querySelectorAll('.edt-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.edt-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.edt-panel').forEach(p => p.classList.remove('active'));
        tab.classList.add('active');
        document.querySelector(`.edt-panel[data-panel="${tab.dataset.edt}"]`).classList.add('active');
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
  
