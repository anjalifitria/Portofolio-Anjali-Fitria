(() => {
  const revealTargets = new Set(document.querySelectorAll([
    '.navbar',
    '.hero-title-wrap',
    '.hero-portrait-wrap',
    '.hero-star',
    '.hero-bottom',
    '.hero-tagline',
    '.marquee-section',
    '.about-section > *',
    '.services-section .section-big-title',
    '.service-item',
    '.gallery-header',
    '.filter-bar',
    '.filter-btn',
    '.work-card',
    '.ui-showcase-header',
    '.portal-wrapper',
    '.contact-card',
    '.contact-item',
    '.site-footer'
  ].join(', ')));

  if ('IntersectionObserver' in window) {
    revealTargets.forEach((element) => element.classList.add('scroll-reveal'));

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('is-revealed', entry.isIntersecting);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    document.documentElement.classList.add('scroll-reveal-ready');
    revealTargets.forEach((element) => revealObserver.observe(element));
  } else {
    revealTargets.forEach((element) => element.classList.add('is-revealed'));
  }

  function applyImageFallback(img) {
    if (!img.dataset.fallback || img.dataset.fallbackApplied) return;
    img.dataset.fallbackApplied = 'true';
    img.src = img.dataset.fallback;
  }

  document.addEventListener('error', (event) => {
    const img = event.target;
    if (img instanceof HTMLImageElement) applyImageFallback(img);
  }, true);

  document.querySelectorAll('img[data-fallback]').forEach((img) => {
    if (img.complete && img.naturalWidth === 0) applyImageFallback(img);
  });

  document.querySelectorAll('form[data-no-submit]').forEach((form) => {
    form.addEventListener('submit', (event) => event.preventDefault());
  });

  // 1. EFEK MAGNET PADA FOTO PROFIL HERO
  const magnetArea = document.getElementById('magnetArea');
  const magnetTarget = document.getElementById('magnetTarget');
  const padding = 140;
  const strength = 5;

  window.addEventListener('mousemove', (e) => {
    if (!magnetArea || !magnetTarget) return;
    const rect = magnetArea.getBoundingClientRect();
    const withinX = e.clientX >= rect.left - padding && e.clientX <= rect.right + padding;
    const withinY = e.clientY >= rect.top - padding && e.clientY <= rect.bottom + padding;

    if (withinX && withinY) {
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / strength;
      const dy = (e.clientY - cy) / strength;
      magnetTarget.style.transition = 'transform 0.3s ease-out';
      magnetTarget.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    } else {
      magnetTarget.style.transition = 'transform 0.6s ease-in-out';
      magnetTarget.style.transform = 'translate3d(0, 0, 0)';
    }
  }, { passive: true });

  // 2. DUAL-ROW MARQUEE BERBASIS SCROLL
  const sketches = [
    { src: 'images/sketsa%201.jpeg', label: 'Sketsa+1' },
    { src: 'images/sketsa%202.jpeg', label: 'Sketsa+2' },
    { src: 'images/sketsa%203.jpeg', label: 'Sketsa+3' },
    { src: 'images/sketsa%204.jpeg', label: 'Sketsa+4' },
    { src: 'images/sketsa%205.jpeg', label: 'Sketsa+5' },
    { src: 'images/sketsa%206.jpeg', label: 'Sketsa+6' }
  ];
  const marqueeSection = document.getElementById('marqueeSection');
  const row1 = document.getElementById('marqueeRow1');
  const row2 = document.getElementById('marqueeRow2');

  function populateRow(el, items) {
    const tripled = [...items, ...items, ...items];
    el.innerHTML = tripled.map((item, i) => `
      <div class="marquee-tile">
        <img
          src="${item.src}"
          alt="Sketsa ${i + 1}"
          loading="lazy"
          data-fallback="https://placehold.co/320x340/E6F8FF/0B2A3D?text=${item.label}"
        />
      </div>
    `).join('');
  }

  if (row1 && row2) {
    populateRow(row1, sketches);
    populateRow(row2, [...sketches].reverse());
  }

  // 3. TENTANG SAYA: ANIMASI TEKS PER KARAKTER SAAT SCROLL
  const revealEl = document.getElementById('revealText');
  let chars = [];
  if (revealEl) {
    const rawText = revealEl.textContent.trim();
    revealEl.innerHTML = rawText.split('').map((ch) => `<span class="reveal-char">${ch}</span>`).join('');
    chars = Array.from(revealEl.querySelectorAll('.reveal-char'));
  }

  function updateScrollAnimations() {
    const scrollY = window.scrollY;
    const vh = window.innerHeight;

    if (marqueeSection && row1 && row2) {
      const sectionTop = marqueeSection.getBoundingClientRect().top + scrollY;
      const offset = (scrollY - sectionTop + vh) * 0.25;
      row1.style.transform = `translate3d(${offset - 240}px, 0, 0)`;
      row2.style.transform = `translate3d(${-(offset - 240)}px, 0, 0)`;
    }

    if (revealEl && chars.length > 0) {
      const rect = revealEl.getBoundingClientRect();
      const start = vh * 0.85;
      const end = vh * 0.25;
      const progress = Math.max(0, Math.min(1, (start - rect.top) / (start - end + rect.height)));
      const total = chars.length;

      chars.forEach((span, i) => {
        const cStart = i / total - 0.1;
        const cEnd = i / total + 0.05;
        if (progress >= cEnd) {
          span.style.opacity = '1';
        } else if (progress <= cStart) {
          span.style.opacity = '0.2';
        } else {
          const local = (progress - cStart) / (cEnd - cStart);
          span.style.opacity = (0.2 + local * 0.8).toFixed(2);
        }
      });
    }
  }

  window.addEventListener('scroll', updateScrollAnimations, { passive: true });
  window.addEventListener('resize', updateScrollAnimations, { passive: true });
  updateScrollAnimations();

  // 4. FILTER GALERI KARYA
  const filterBtns = document.querySelectorAll('.filter-btn');
  const workCards = document.querySelectorAll('.work-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.filter;
      workCards.forEach((card) => {
        card.classList.toggle('is-hidden', !(cat === 'all' || card.dataset.category === cat));
      });
    });
  });

  // 5. LIGHTBOX MODAL
  const lightbox = document.getElementById('lightbox');
  const lbMedia = document.getElementById('lbMedia');
  const lbTitle = document.getElementById('lbTitle');
  const lbDesc = document.getElementById('lbDesc');
  const lbClose = document.getElementById('lbClose');

  workCards.forEach((card) => {
    card.addEventListener('click', () => {
      const title = card.dataset.title;
      const desc = card.dataset.desc;
      const media = card.dataset.media;
      const fallback = card.dataset.fallback || 'https://placehold.co/600x800/E6F8FF/0B2A3D?text=Preview';
      const type = card.dataset.type;

      lbTitle.textContent = title;
      lbDesc.textContent = desc;
      if (type === 'video') {
        lbMedia.innerHTML = `<video src="${media}" controls autoplay></video>`;
      } else {
        lbMedia.innerHTML = `<img src="${media}" alt="${title}" data-fallback="${fallback}" />`;
      }
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
    });
  });

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    lbMedia.innerHTML = '';
  }

  lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // 6. SLIDING CURTAIN LOGIN & SIGNUP PORTAL
  const portal = document.getElementById('portal');
  const inP = document.getElementById('inP');
  const upP = document.getElementById('upP');
  const cIn = document.getElementById('cIn');
  const cUp = document.getElementById('cUp');
  let lock = false;

  function setInert(mode) {
    const isSignin = mode === 'signin';
    inP.inert = !isSignin;
    cIn.inert = !isSignin;
    upP.inert = isSignin;
    cUp.inert = isSignin;
  }

  function switchMode(next) {
    const prev = portal.dataset.mode;
    if (lock || next === prev) return;
    lock = true;

    const outPane = prev === 'signin' ? inP : upP;
    const outCurtain = prev === 'signin' ? cIn : cUp;
    portal.dataset.curtain = next;
    outPane.classList.add('is-leaving');
    outCurtain.classList.add('is-leaving');

    setTimeout(() => {
      outPane.classList.remove('is-leaving');
      outCurtain.classList.remove('is-leaving');
      portal.dataset.mode = next;
      setInert(next);
    }, 275);

    setTimeout(() => { lock = false; }, 600);
  }

  document.querySelectorAll('[data-sw]').forEach((btn) => {
    btn.addEventListener('click', () => switchMode(btn.dataset.sw));
  });
})();
