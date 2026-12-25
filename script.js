/* ═══════════════════════════════════════════════
   TERRY ZEN PORTFOLIO — script.js
   ═══════════════════════════════════════════════ */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── 1. NAVBAR: scroll behaviour + active link + hamburger ── */
const navbar     = document.getElementById('navbar');
const hamburger  = document.getElementById('hamburger');
const navLinks   = document.getElementById('navLinks');
const backToTop  = document.getElementById('backToTop');
const allLinks   = [...document.querySelectorAll('.nav-link')];
const sections   = [...document.querySelectorAll('section[id]')];

/* Sliding pill indicator inside desktop navbar */
const navPill = document.createElement('span');
navPill.className = 'nav-pill';
navPill.setAttribute('aria-hidden', 'true');
navLinks.appendChild(navPill);

let activeNavId = 'home';
let hoveredLink = null;
let lastScrolled = false;
let lastBackToTop = false;
let resizeTimer = null;

function moveNavPill(target, instant = false) {
  if (!target || window.innerWidth <= 768) return;
  if (instant) navPill.style.transition = 'none';
  navPill.style.width = `${target.offsetWidth}px`;
  navPill.style.height = `${target.offsetHeight}px`;
  navPill.style.transform = `translate3d(${target.offsetLeft}px, ${target.offsetTop}px, 0)`;
  if (instant) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        navPill.style.transition = '';
      });
    });
  }
}

function syncNavPill(instant = false) {
  const target = hoveredLink || navLinks.querySelector('.nav-link.active') || allLinks[0];
  moveNavPill(target, instant);
}

/* Debounced sync for navbar pill indicator */
function handleResizeSync() {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => syncNavPill(true), 120);
}
requestAnimationFrame(() => {
  syncNavPill(true);
  navPill.classList.add('ready');
});
window.addEventListener('load', () => {
  syncNavPill(true);
  navPill.classList.add('ready');
});
window.addEventListener('resize', handleResizeSync, { passive: true });

/* IntersectionObserver for active nav link (compatible with content-visibility: auto) */
function setActiveNav(id) {
  if (!id || id === activeNavId) return;
  activeNavId = id;
  let activeEl = null;
  for (let i = 0; i < allLinks.length; i++) {
    const isMatch = allLinks[i].getAttribute('href') === `#${id}`;
    allLinks[i].classList.toggle('active', isMatch);
    if (isMatch) activeEl = allLinks[i];
  }
  if (!hoveredLink && activeEl) moveNavPill(activeEl);
}

const navObserver = new IntersectionObserver((entries) => {
  if ((window.scrollY || window.pageYOffset) < 100) {
    setActiveNav('home');
    return;
  }
  let topMost = null;
  for (const entry of entries) {
    if (entry.isIntersecting) {
      if (!topMost || entry.boundingClientRect.top < topMost.boundingClientRect.top) {
        topMost = entry;
      }
    }
  }
  if (topMost && topMost.target.id) {
    setActiveNav(topMost.target.id);
  }
}, {
  rootMargin: '-20% 0px -65% 0px',
  threshold: 0
});
sections.forEach(sec => navObserver.observe(sec));
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => syncNavPill(true));
}

if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  allLinks.forEach(link => {
    link.addEventListener('mouseenter', () => {
      hoveredLink = link;
      moveNavPill(link);
    });
  });
  navLinks.addEventListener('mouseleave', () => {
    hoveredLink = null;
    syncNavPill();
  });
}

navLinks.addEventListener('transitionend', (e) => {
  if (e.propertyName === 'padding-left' && e.target.classList.contains('nav-link')) {
    syncNavPill(true);
  }
});

let scrollTicking = false;
function onScroll() {
  const y = window.scrollY || window.pageYOffset;
  const isScrolled = y > 40;
  if (isScrolled !== lastScrolled) {
    lastScrolled = isScrolled;
    navbar.classList.toggle('scrolled', isScrolled);
    requestAnimationFrame(() => syncNavPill());
  }
  const showBackToTop = y > 300;
  if (showBackToTop !== lastBackToTop) {
    lastBackToTop = showBackToTop;
    backToTop.classList.toggle('visible', showBackToTop);
  }
  if (y < 100 && activeNavId !== 'home') {
    setActiveNav('home');
  }
  scrollTicking = false;
}
window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    scrollTicking = true;
    requestAnimationFrame(onScroll);
  }
}, { passive: true });

function toggleMenu(forceState) {
  const willOpen = typeof forceState === 'boolean'
    ? forceState
    : !navLinks.classList.contains('open');

  hamburger.classList.toggle('open', willOpen);
  navLinks.classList.toggle('open', willOpen);
  hamburger.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
}

hamburger.addEventListener('click', (e) => {
  e.stopPropagation();
  toggleMenu();
});

// Close mobile nav when a link is clicked
allLinks.forEach(link => {
  link.addEventListener('click', () => {
    toggleMenu(false);
  });
});

// Close mobile nav when clicking outside navbar
document.addEventListener('click', (e) => {
  if (navLinks.classList.contains('open') && !navbar.contains(e.target)) {
    toggleMenu(false);
  }
});

// Close on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && navLinks.classList.contains('open')) {
    toggleMenu(false);
  }
});

// Reset on screen resize to desktop
window.addEventListener('resize', () => {
  if (window.innerWidth > 768 && navLinks.classList.contains('open')) {
    toggleMenu(false);
  }
});


/* ── 2. HERO FADE-IN + TEXT SCRAMBLE (immediate on load) ── */
function scrambleElement(el, duration = 1200) {
  if (!el || reduceMotion) return;

  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const segments = [];
  let node;
  while ((node = walker.nextNode())) {
    const clean = node.nodeValue.replace(/^\s+|\s+$/g, (m) => (m.includes('\n') ? '' : m));
    if (!clean.trim()) continue;
    node.nodeValue = clean;
    segments.push({ node, text: clean });
  }

  const totalChars = segments.reduce((sum, s) => sum + s.text.length, 0);
  if (!totalChars) return;

  el.setAttribute('aria-label', segments.map(s => s.text).join(''));

  const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lower = 'abcdefghijklmnopqrstuvwxyz';
  const start = performance.now();
  let lastTick = 0;

  function frame(now) {
    const progress = Math.min((now - start) / duration, 1);
    if (progress < 1 && now - lastTick < 35) {
      requestAnimationFrame(frame);
      return;
    }
    lastTick = now;

    const resolvedCount = Math.floor(progress * totalChars);
    let globalIdx = 0;

    for (const seg of segments) {
      let out = '';
      for (let i = 0; i < seg.text.length; i++) {
        const ch = seg.text[i];
        if (globalIdx < resolvedCount || ch === ' ' || ch === ',') {
          out += ch;
        } else {
          const pool = ch === ch.toUpperCase() && ch !== ch.toLowerCase() ? upper : lower;
          out += pool[Math.floor(Math.random() * pool.length)];
        }
        globalIdx++;
      }
      seg.node.nodeValue = out;
    }

    if (progress < 1) {
      requestAnimationFrame(frame);
    } else {
      for (const seg of segments) seg.node.nodeValue = seg.text;
    }
  }

  requestAnimationFrame(frame);
}

window.addEventListener('DOMContentLoaded', () => {
  const heroEls = document.querySelectorAll('.hero .fade-up');
  heroEls.forEach((el, i) => {
    setTimeout(() => {
      el.classList.add('visible');
      if (el.classList.contains('hero-title')) scrambleElement(el);
    }, 150 + i * 150);
  });
});


/* ── 3. SCROLL REVEAL (Intersection Observer) ── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.12,
  rootMargin: '0px 0px -40px 0px'
});

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// Tahan fade-in gambar (profil, project, sertifikat) sampai selesai dimuat jika lazy-loaded
document.querySelectorAll('.avatar-img, .project-img-wrap img, .cert-img-wrap img').forEach(img => {
  if (!img.complete) {
    img.classList.add('img-loading');
    const done = () => img.classList.remove('img-loading');
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', done, { once: true });
  }
});


/* ── 4. SECTION FILTERS (Projects & Certificate Album) ── */
function setupFilter(sectionId, cardSelector) {
  const section = document.getElementById(sectionId);
  if (!section) return;

  const btns = [...section.querySelectorAll('.filter-btn')];
  const cards = [...section.querySelectorAll(cardSelector)];

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;
      cards.forEach(card => {
        const match = filter === 'all' || card.dataset.category === filter;
        if (match) {
          card.classList.remove('hidden');
          card.style.animation = 'filterIn 0.4s cubic-bezier(0.4,0,0.2,1) both';
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
}

setupFilter('projects', '.project-card');

/* Certificate album: 3 category cards -> open matching certificates */
const albumCategories = document.getElementById('albumCategories');
const albumToolbar    = document.getElementById('albumToolbar');
const albumGrid       = document.getElementById('albumGrid');
const albumBack       = document.getElementById('albumBack');
const albumTitle      = document.getElementById('albumActiveTitle');

if (albumCategories && albumToolbar && albumGrid && albumBack && albumTitle) {
  const catCards  = [...albumCategories.querySelectorAll('.album-cat-card')];
  const certCards = [...albumGrid.querySelectorAll('.cert-card')];

  // Sync certificate count badge per category automatically
  catCards.forEach(cat => {
    const count = certCards.filter(c => c.dataset.category === cat.dataset.category).length;
    const countEl = cat.querySelector('.album-cat-count');
    if (countEl) countEl.textContent = `${count} sertifikat`;

    cat.addEventListener('click', () => {
      const target = cat.dataset.category;
      const titleEl = cat.querySelector('h3');
      albumTitle.textContent = titleEl ? titleEl.textContent : '';

      albumCategories.classList.add('hidden');
      albumToolbar.classList.remove('hidden');
      albumGrid.classList.remove('hidden');

      certCards.forEach(card => {
        const match = card.dataset.category === target;
        card.classList.toggle('hidden', !match);
        if (match) {
          card.classList.add('visible');
          card.style.animation = 'filterIn 0.4s cubic-bezier(0.4,0,0.2,1) both';
        }
      });
    });
  });

  albumBack.addEventListener('click', () => {
    albumToolbar.classList.add('hidden');
    albumGrid.classList.add('hidden');
    albumCategories.classList.remove('hidden');
    catCards.forEach(cat => {
      cat.classList.add('visible');
      cat.style.animation = 'filterIn 0.4s cubic-bezier(0.4,0,0.2,1) both';
    });
  });
}

// Inject keyframe for filter animation
const style = document.createElement('style');
style.textContent = `
  @keyframes filterIn {
    from { opacity: 0; transform: scale(0.95) translateY(10px); }
    to   { opacity: 1; transform: scale(1) translateY(0); }
  }
`;
document.head.appendChild(style);


/* ── 5. LIGHTBOX (Certificate Album) ── */
const lightbox        = document.getElementById('lightbox');
const lightboxImg     = document.getElementById('lightboxImg');
const lightboxCaption = document.getElementById('lightboxCaption');

function openLightbox(card) {
  const img     = card.querySelector('img');
  const caption = card.querySelector('h4');
  const sub     = card.querySelector('p');

  if (!img) return;

  lightboxImg.src = img.src;
  lightboxImg.alt = img.alt;
  lightboxCaption.textContent = (caption ? caption.textContent : '') +
                                (sub     ? '  ·  ' + sub.textContent : '');
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
  lightboxImg.src = '';
}

// Close on Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeLightbox();
});

// Prevent closing when clicking the image itself
lightboxImg.addEventListener('click', e => e.stopPropagation());


/* ── 6. POINTER EFFECTS (cursor glow) ──
   One rAF-throttled listener, skips touch devices / reduced motion,
   and writes transform-only changes so no layout is recomputed. */
const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

if (canHover && !reduceMotion) {
  const cursorGlow = document.createElement('div');
  cursorGlow.style.cssText = `
    position: fixed;
    top: 0; left: 0;
    width: 300px; height: 300px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(200,96,44,0.05) 0%, transparent 70%);
    pointer-events: none;
    z-index: 0;
    contain: strict;
    transform: translate3d(-9999px, -9999px, 0) translate(-50%,-50%);
    will-change: transform;
  `;
  document.body.appendChild(cursorGlow);

  let mx = 0, my = 0, pointerTicking = false;

  function applyPointerEffects() {
    cursorGlow.style.transform =
      `translate3d(${mx}px, ${my}px, 0) translate(-50%,-50%)`;

    pointerTicking = false;
  }

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    if (!pointerTicking) {
      pointerTicking = true;
      requestAnimationFrame(applyPointerEffects);
    }
  }, { passive: true });
}
