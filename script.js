/* ═══════════════════════════════════════════════
   TERRY ZEN PORTFOLIO — script.js
   ═══════════════════════════════════════════════ */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── 1. NAVBAR: scroll behaviour + active link + hamburger ── */
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
const backToTop = document.getElementById('backToTop');
const allLinks = [...document.querySelectorAll('.nav-link')];
const sections = [...document.querySelectorAll('section[id]')];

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
  const heroEls = document.querySelectorAll('.hero .fade-up, .hero .mask-rise');
  heroEls.forEach((el, i) => {
    setTimeout(() => {
      el.classList.add('visible');
    }, 120 + i * 140);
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

document.querySelectorAll('.reveal, .flip-in').forEach(el => revealObserver.observe(el));

// Tahan fade-in gambar (profil, project, sertifikat) sampai selesai dimuat jika lazy-loaded
document.querySelectorAll('.project-img-wrap img, .cert-img-wrap img').forEach(img => {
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
      if (sectionId === 'projects' && typeof window.syncHangingProjects === 'function') {
        window.syncHangingProjects(filter);
      }
    });
  });
}

setupFilter('projects', '.project-card');

/* Certificate album: 3 category cards -> open matching certificates */
const albumCategories = document.getElementById('albumCategories');
const albumToolbar = document.getElementById('albumToolbar');
const albumGrid = document.getElementById('albumGrid');
const albumBack = document.getElementById('albumBack');
const albumTitle = document.getElementById('albumActiveTitle');

if (albumCategories && albumToolbar && albumGrid && albumBack && albumTitle) {
  const catCards = [...albumCategories.querySelectorAll('.album-cat-card')];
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
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxCaption = document.getElementById('lightboxCaption');

function openLightbox(card) {
  const img = card.querySelector('img');
  const caption = card.querySelector('h4');
  const sub = card.querySelector('p');

  if (!img) return;

  lightboxImg.src = img.src;
  lightboxImg.alt = img.alt;
  lightboxCaption.textContent = (caption ? caption.textContent : '') +
    (sub ? '  ·  ' + sub.textContent : '');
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


/* ── 6. POINTER EFFECTS removed for lighter scroll & paint performance ── */


/* ── 7. HERO SCANNER BACKGROUND (Exact 1:1 WebGL2 port of React Bits Scanner) ── */
(function initScannerWebGL() {
  const MAX_PINGS = 6;
  const INTRO_SECONDS = 2;
  const DIRECTIONS = { vertical: 0, horizontal: 1, diagonal: 2 };

  const container = document.getElementById('scannerContainer');
  const canvas = document.getElementById('scannerCanvas');
  if (!container || !canvas) return;

  const gl = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false
  });
  if (!gl) return;

  const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

  const FRAGMENT = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uWave;
uniform float uSweep;
uniform float uSweepWidth;
uniform float uTrail;
uniform float uScale;
uniform float uFrequency;
uniform float uRipple;
uniform float uDensity;
uniform float uLineWidth;
uniform float uGlow;
uniform float uDirection;
uniform float uSpread;
uniform float uBrightness;
uniform float uVignette;
uniform float uOpacity;
uniform float uScanline;
uniform float uRatio;
uniform float uGrain;
uniform float uTime;
uniform vec2 uMouse;
uniform float uPresence;
uniform float uMouseRadius;
uniform float uMouseStrength;
uniform float uAttract;
uniform vec3 uPings[${MAX_PINGS}];
uniform float uIntro;
uniform float uLightMode;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform vec3 uColor3;

out vec4 fragColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float signal(vec2 p, float t) {
  float w = sin(p.x * 1.3 + t * 0.7);
  w += sin(p.y * 1.7 - t * 0.52) * 0.8;
  w += sin((p.x + p.y) * 0.9 + t * 0.91) * 0.6;
  w += sin((p.x - p.y) * 1.53 - t * 0.63) * 0.42;
  return w * 0.35;
}

float smoother(float x) {
  x = clamp(x, 0.0, 1.0);
  return x * x * x * (x * (x * 6.0 - 15.0) + 10.0);
}

vec2 axes(vec2 p) {
  if (uDirection < 0.5) return vec2(p.y, p.x);
  if (uDirection < 1.5) return vec2(p.x, -p.y);
  return vec2((p.x + p.y) * 0.70710678, (p.x - p.y) * 0.70710678);
}

float coverage(float lc, float width) {
  float fw = max(fwidth(lc), 1e-5);
  float dist = abs(fract(lc + 0.5) - 0.5) / fw;
  float crowd = smoothstep(0.2, 0.55, fw);
  float cover = clamp(width * 0.5 + 0.5 - dist, 0.0, 1.0) * min(width, 1.0);
  return mix(cover, min(width * fw, 1.0), crowd);
}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - uResolution) / uResolution.y;
  vec2 p = uv / max(uScale, 0.001);
  vec2 ax = axes(p);

  float sig = signal(p * uFrequency, uWave);
  float coord = ax.x + sig * uRipple;

  vec2 mp = uMouse / max(uScale, 0.001);
  vec2 md = p - mp;
  float radius = max(uMouseRadius / max(uScale, 0.001), 0.01);
  float lens = exp(-dot(md, md) / (radius * radius)) * uPresence;
  float mouseAxis = axes(mp).x + signal(mp * uFrequency, uWave) * uRipple;
  coord -= (coord - mouseAxis) * lens * uMouseStrength * mix(0.55, -0.9, uAttract);

  float pingLight = 0.0;
  for (int i = 0; i < ${MAX_PINGS}; i++) {
    vec3 ping = uPings[i];
    if (ping.z < 0.0) continue;
    float d = length(uv - ping.xy);
    float age = ping.z;
    float r = age * 1.1;
    float w = 0.12 + age * 0.1;
    float band = exp(-((d - r) * (d - r)) / (w * w));
    float fade = exp(-age * 0.9) * smoothstep(0.0, 0.12, age);
    coord += band * fade * 0.018 / max(uScale, 0.001);
    pingLight += band * fade;
  }

  float u = fract(uSweep - coord / max(uSweepWidth, 0.05));
  float tail = mix(11.0, 1.8, clamp(uTrail, 0.0, 1.0));
  float lead = smoothstep(0.84, 1.0, u);
  lead *= lead;
  float sweep = max(exp(-u * tail), lead);
  float head = max(exp(-u * 26.0), lead * lead * lead);

  float introFront = mix(-1.6, 1.6, smoother(uIntro)) / max(uScale, 0.001);
  float reveal = 1.0 - smoothstep(introFront - 0.05, introFront + 0.3, coord);
  float introHead = exp(-abs(coord - introFront) * 14.0) * (1.0 - uIntro) * step(0.0001, 1.0 - uIntro);
  reveal = mix(reveal, 1.0, step(0.9999, uIntro));

  float lit = clamp(sweep * 0.86 + lens * uMouseStrength * 0.7 + pingLight * 0.9 + introHead, 0.0, 1.6);
  float hot = clamp(head + introHead + pingLight * 0.35, 0.0, 1.0);

  float lc = coord * uDensity;
  float width = uLineWidth * (1.0 + lit * 1.4 + hot * 0.9);
  float thread = 0.62 + 0.38 * hash(vec2(floor(lc + 0.5), 3.7));
  float split = uSpread * (0.5 + lit * 1.3) * max(fwidth(lc), 1e-5);
  float cg = coverage(lc, width);
  float cr = coverage(lc + split, width);
  float cb = coverage(lc - split, width);

  float fw = max(fwidth(lc), 1e-5);
  float dist = abs(fract(lc + 0.5) - 0.5) / fw;
  float crowd = smoothstep(0.2, 0.55, fw);
  float halo = exp(-dist / (3.0 + uGlow * 9.0)) * (1.0 - crowd) * uGlow * lit * 1.15;

  float base = 0.11 * reveal;
  float level = (base + lit * (1.0 - base)) * thread * uBrightness;

  vec3 tone = mix(uColor1, uColor2, smoothstep(0.05, 0.75, lit));
  tone = mix(tone, uColor3, hot);
  vec3 haloTone = mix(uColor1, uColor2, 0.65);

  float vx = smoother((1.0 - abs(uv.x / (uResolution.x / uResolution.y))) / 0.6);
  float vy = smoother((1.0 - abs(uv.y)) / 0.6);
  float vignette = mix(1.0, vx * vy, uVignette);

  vec3 cover3 = vec3(cr, cg, cb);
  float alphaLine = max(max(cr, cg), cb) * level;
  vec3 colLine = tone * cover3 * level;

  float grain = (hash(gl_FragCoord.xy + fract(uTime) * 91.7) - 0.5) * uGrain;
  float scan = 1.0 - uScanline * 0.55 * (0.5 + 0.5 * cos(gl_FragCoord.y * 6.2831853 / (3.0 * uRatio)));

  if (uLightMode > 0.5) {
    float ink = clamp(alphaLine * vignette * scan, 0.0, 1.0);
    float wash = clamp(halo * 0.28 * vignette, 0.0, 1.0);
    float alpha = clamp(ink + wash * (1.0 - ink) + grain * 0.5 * ink, 0.0, 1.0) * uOpacity;
    vec3 col = (tone * ink + haloTone * wash * (1.0 - ink)) / max(ink + wash * (1.0 - ink), 1e-4);
    fragColor = vec4(col * alpha, alpha);
    return;
  }

  vec3 col = (colLine + haloTone * halo) * vignette * scan;
  float alpha = clamp(max(alphaLine, halo) * vignette * scan + grain * max(alphaLine, 0.04), 0.0, 1.0);
  col = clamp(col + grain * 0.6 * alpha, 0.0, 1.0);
  col = min(col, vec3(alpha));
  fragColor = vec4(col * uOpacity, alpha * uOpacity);
}`;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const toRgb = hex => {
    let h = String(hex || '#ffffff').replace('#', '').trim();
    if (h.length === 3 || h.length === 4) {
      h = h.slice(0, 3).split('').map(c => c + c).join('');
    }
    const num = parseInt(h.slice(0, 6), 16);
    if (Number.isNaN(num)) return [1, 1, 1];
    return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
  };

  const compile = (type, source) => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
    gl.deleteShader(shader);
    return null;
  };

  const link = () => {
    const vertex = compile(gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) return null;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return null;
    }
    const uniforms = {};
    const total = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < total; i++) {
      const info = gl.getActiveUniform(program, i);
      if (info) uniforms[info.name.replace(/\[0\]$/, '')] = gl.getUniformLocation(program, info.name);
    }
    return { program, uniforms };
  };

  // Exact user props
  const s = {
    color1: '#9a3412',
    color2: '#ea580c',
    color3: '#eab308',
    speed: 0.7,
    sweepSpeed: 0.25,
    sweepWidth: 1.6,
    trail: 0.53,
    scale: 1.25,
    frequency: 2,
    ripple: 0.32,
    bandDensity: 11,
    lineWidth: 1.2,
    glow: 0.6,
    direction: DIRECTIONS.vertical,
    colorSpread: 0.7,
    brightness: 1,
    vignette: 0.3,
    scanline: 0.5,
    grain: 0.04,
    opacity: 0.68,
    mouseInteraction: true,
    mouseRadius: 0.5,
    mouseStrength: 0.7,
    attract: false,
    clickEffect: 'ping',
    intro: true,
    lightMode: true
  };

  const c1 = toRgb(s.color1);
  const c2 = toRgb(s.color2);
  const c3 = toRgb(s.color3);

  const shader = link();
  if (!shader) return;
  const u = shader.uniforms;
  const vao = gl.createVertexArray();

  const view = { width: 1, height: 1, ratio: 1 };
  const pointer = { x: 0, y: 0, inside: false };
  const mouse = { x: 0, y: 0, ready: false };
  const pings = new Float32Array(MAX_PINGS * 3);
  for (let k = 0; k < MAX_PINGS; k++) pings[k * 3 + 2] = -1;
  let pingIndex = 0;
  let presence = 0;
  let wave = 0;
  let sweep = -0.39;
  let clock = 0;
  let introClock = s.intro && !reduceMotion ? 0 : 1;
  let raf = 0;
  let last = 0;
  let visible = true;
  let quiet = 0;

  const toUv = (x, y) => [(x * 2 - view.width) / view.height, (view.height - y * 2) / view.height];

  const draw = () => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(shader.program);
    gl.uniform2f(u.uResolution, canvas.width, canvas.height);
    gl.uniform1f(u.uWave, wave);
    gl.uniform1f(u.uSweep, sweep);
    gl.uniform1f(u.uSweepWidth, s.sweepWidth);
    gl.uniform1f(u.uTrail, s.trail);
    gl.uniform1f(u.uScale, s.scale);
    gl.uniform1f(u.uFrequency, s.frequency);
    gl.uniform1f(u.uRipple, s.ripple);
    gl.uniform1f(u.uDensity, s.bandDensity);
    gl.uniform1f(u.uLineWidth, s.lineWidth * view.ratio);
    gl.uniform1f(u.uGlow, s.glow);
    gl.uniform1f(u.uDirection, s.direction);
    gl.uniform1f(u.uSpread, s.colorSpread);
    gl.uniform1f(u.uBrightness, s.brightness);
    gl.uniform1f(u.uVignette, s.vignette);
    gl.uniform1f(u.uOpacity, s.opacity);
    gl.uniform1f(u.uScanline, s.scanline);
    gl.uniform1f(u.uRatio, view.ratio);
    gl.uniform1f(u.uGrain, s.grain);
    gl.uniform1f(u.uTime, clock);
    gl.uniform2f(u.uMouse, mouse.x, mouse.y);
    gl.uniform1f(u.uPresence, s.mouseInteraction ? presence : 0);
    gl.uniform1f(u.uMouseRadius, s.mouseRadius);
    gl.uniform1f(u.uMouseStrength, s.mouseStrength);
    gl.uniform1f(u.uAttract, s.attract ? 1 : 0);
    gl.uniform3fv(u.uPings, pings);
    gl.uniform1f(u.uIntro, introClock);
    gl.uniform1f(u.uLightMode, s.lightMode ? 1 : 0);
    gl.uniform3fv(u.uColor1, c1);
    gl.uniform3fv(u.uColor2, c2);
    gl.uniform3fv(u.uColor3, c3);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindVertexArray(vao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const resize = () => {
    view.width = Math.max(1, container.clientWidth);
    view.height = Math.max(1, container.clientHeight);
    // Cap DPR at 1.5 on mobile for smoother WebGL2 performance
    view.ratio = Math.min(window.devicePixelRatio || 1, window.innerWidth <= 768 ? 1.5 : 2);
    canvas.width = Math.max(1, Math.round(view.width * view.ratio));
    canvas.height = Math.max(1, Math.round(view.height * view.ratio));
    draw();
    wake();
  };

  const frame = now => {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = last ? clamp((now - last) / 1000, 0, 1 / 20) : 1 / 60;
    last = now;
    clock += dt;
    if (!reduceMotion) {
      wave += dt * s.speed;
      sweep += dt * s.sweepSpeed;
    }
    if (introClock < 1) introClock = Math.min(1, introClock + dt / INTRO_SECONDS);
    const target = toUv(pointer.x, pointer.y);
    const follow = 1 - Math.exp(-dt / 0.09);
    mouse.x += (target[0] - mouse.x) * follow;
    mouse.y += (target[1] - mouse.y) * follow;
    presence += ((pointer.inside && s.mouseInteraction ? 1 : 0) - presence) * (1 - Math.exp(-dt / 0.3));
    let busy = (!reduceMotion && (s.speed !== 0 || s.sweepSpeed !== 0)) || introClock < 1 || presence > 0.001;
    for (let k = 0; k < MAX_PINGS; k++) {
      if (pings[k * 3 + 2] < 0) continue;
      pings[k * 3 + 2] += dt;
      if (pings[k * 3 + 2] > 4) pings[k * 3 + 2] = -1;
      else busy = true;
    }
    draw();
    quiet = busy ? 0 : quiet + dt;
    if (quiet < 0.5) raf = requestAnimationFrame(frame);
  };

  function wake() {
    quiet = 0;
    if (!raf && visible && !document.hidden) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  }

  const locate = event => {
    const rect = container.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    return { x, y, inside: x >= 0 && y >= 0 && x <= rect.width && y <= rect.height };
  };

  window.addEventListener('pointermove', event => {
    const { x, y, inside } = locate(event);
    const was = pointer.inside;
    pointer.inside = inside;
    if (inside) {
      pointer.x = x;
      pointer.y = y;
      if (!was || !mouse.ready) {
        const [ux, uy] = toUv(x, y);
        mouse.x = ux;
        mouse.y = uy;
        mouse.ready = true;
      }
    }
    if (inside || was) wake();
  }, { passive: true });

  window.addEventListener('pointerdown', event => {
    if (s.clickEffect !== 'ping' || reduceMotion) return;
    const { x, y, inside } = locate(event);
    if (!inside) return;
    const [ux, uy] = toUv(x, y);
    pings[pingIndex * 3] = ux;
    pings[pingIndex * 3 + 1] = uy;
    pings[pingIndex * 3 + 2] = 0;
    pingIndex = (pingIndex + 1) % MAX_PINGS;
    wake();
  }, { passive: true });

  document.documentElement.addEventListener('pointerleave', () => {
    pointer.inside = false;
    wake();
  });

  document.addEventListener('visibilitychange', () => wake());

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);

  const intersection = new IntersectionObserver(entries => {
    visible = entries.some(entry => entry.isIntersecting);
    if (visible) wake();
  });
  intersection.observe(container);

  resize();
})();


/* ═══════════════════════════════════════════════════════════════
   3D ID CARD LANYARD — Physics Rope + Flip + Hover Tilt
   Zero-dependency Vanilla JS port optimized for 60fps & low CPU:
   - HiDPI canvas rendering (DPR capped at 2)
   - Verlet ribbon physics with pointer capture drag
   - Automatic sleep loop when settled + IntersectionObserver pause
   - Full keyboard flip & prefers-reduced-motion support
   ═══════════════════════════════════════════════════════════════ */
(function initIDCardLanyard() {
  const root = document.getElementById('idCardLanyard');
  const stage = document.getElementById('idclStage');
  const canvas = document.getElementById('idclCanvas');
  const rail = document.getElementById('idclRail');
  const card = document.getElementById('idclCard');
  const flipper = document.getElementById('idclFlipper');
  const barcodeEl = document.getElementById('idclBarcode');
  const hint = document.getElementById('idclHint');

  if (!root || !stage || !canvas || !rail || !card || !flipper) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Build crisp deterministic barcode
  if (barcodeEl) {
    barcodeEl.innerHTML = '';
    for (let i = 0; i < 30; i++) {
      const bar = document.createElement('span');
      bar.style.height = ((i * 37) % 100 > 38 ? 100 : 56) + '%';
      barcodeEl.appendChild(bar);
    }
  }

  // Physics constants tuned for compact section-anchored card
  const NUM_POINTS = 11;
  const REST_LENGTH = 78;
  const SEGMENT_LENGTH = REST_LENGTH / (NUM_POINTS - 1);
  const GRAVITY = 0.52;
  const FRICTION = 0.965;
  const CONSTRAINT_ITERATIONS = 6;
  const TAP_THRESHOLD = 6;
  const MAX_TILT = 11;

  let width = 348;
  let height = 575;
  let dpr = 1;
  const anchor = { x: 150, y: 8 };

  const points = [];
  for (let i = 0; i < NUM_POINTS; i++) {
    const y = anchor.y + i * SEGMENT_LENGTH;
    points.push({ x: anchor.x, y, oldx: anchor.x, oldy: y, pinned: i === 0 });
  }

  let dragging = false;
  let pointerId = null;
  let flipped = false;
  let interacted = false;
  let hovering = false;
  let visible = false;
  let raf = 0;

  let downPos = { x: 0, y: 0 };
  let pointer = { x: anchor.x, y: anchor.y + REST_LENGTH };
  let lastPointer = { x: pointer.x, y: pointer.y };

  let flipTarget = 0;
  let flipCurrent = 0;
  const tiltTarget = { x: 0, y: 0 };
  const tiltCurrent = { x: 0, y: 0 };

  function markInteracted() {
    if (!interacted) {
      interacted = true;
      if (hint) hint.classList.add('idcl-hint-hidden');
    }
  }

  function resize() {
    const rect = stage.getBoundingClientRect();
    width = Math.max(260, rect.width || 348);
    height = Math.max(480, rect.height || 575);
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const newAnchorX = width * 0.5;
    const dx = newAnchorX - anchor.x;
    anchor.x = newAnchorX;
    anchor.y = 6;

    for (let i = 0; i < points.length; i++) {
      points[i].x += dx;
      points[i].oldx += dx;
    }

    rail.style.left = anchor.x + 'px';
    rail.style.top = (anchor.y - 3) + 'px';
    renderFrame();
    wake();
  }

  function getStagePos(e) {
    const rect = stage.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  function clampPoint(p) {
    const marginX = 20;
    const minY = anchor.y + 12;
    const maxY = height - 48;
    if (p.x < marginX) p.x = marginX;
    else if (p.x > width - marginX) p.x = width - marginX;
    if (p.y < minY) p.y = minY;
    else if (p.y > maxY) p.y = maxY;
  }

  function stepPhysics() {
    if (reduceMotion) {
      for (let i = 1; i < points.length; i++) {
        points[i].x = anchor.x;
        points[i].y = anchor.y + i * SEGMENT_LENGTH;
        points[i].oldx = points[i].x;
        points[i].oldy = points[i].y;
      }
      flipCurrent = flipTarget;
      tiltCurrent.x = tiltTarget.x;
      tiltCurrent.y = tiltTarget.y;
      return false;
    }

    let energy = 0;

    for (let i = 1; i < points.length; i++) {
      if (dragging && i === points.length - 1) continue;
      const p = points[i];
      const vx = (p.x - p.oldx) * FRICTION;
      const vy = (p.y - p.oldy) * FRICTION;
      p.oldx = p.x;
      p.oldy = p.y;
      p.x += vx;
      p.y += vy + GRAVITY;
      energy += Math.abs(vx) + Math.abs(vy);
    }

    points[0].x = anchor.x;
    points[0].y = anchor.y;
    if (dragging) {
      const last = points[points.length - 1];
      last.oldx = lastPointer.x;
      last.oldy = lastPointer.y;
      last.x = pointer.x;
      last.y = pointer.y;
    }

    for (let iter = 0; iter < CONSTRAINT_ITERATIONS; iter++) {
      for (let i = 0; i < points.length - 1; i++) {
        const p1 = points[i];
        const p2 = points[i + 1];
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 0.0001;
        const diff = (SEGMENT_LENGTH - dist) / dist;
        const offX = dx * diff * 0.5;
        const offY = dy * diff * 0.5;
        const p1Locked = p1.pinned;
        const p2Locked = dragging && i + 1 === points.length - 1;
        if (!p1Locked) {
          p1.x -= offX;
          p1.y -= offY;
        }
        if (!p2Locked) {
          p2.x += offX;
          p2.y += offY;
        }
      }
      points[0].x = anchor.x;
      points[0].y = anchor.y;
    }

    for (let i = 1; i < points.length; i++) {
      clampPoint(points[i]);
    }

    // Smooth flip and 3D tilt interpolation
    const df = flipTarget - flipCurrent;
    flipCurrent += df * 0.14;
    const dtx = tiltTarget.x - tiltCurrent.x;
    const dty = tiltTarget.y - tiltCurrent.y;
    tiltCurrent.x += dtx * 0.16;
    tiltCurrent.y += dty * 0.16;

    const settling = Math.abs(df) + Math.abs(dtx) + Math.abs(dty);
    return dragging || hovering || energy > 0.08 || settling > 0.06;
  }

  function drawRope() {
    ctx.clearRect(0, 0, width, height);

    const path = [{ x: points[0].x, y: points[0].y }];
    for (let i = 1; i < points.length - 1; i++) {
      path.push({
        x: points[i].x,
        y: points[i].y,
        cx: (points[i].x + points[i + 1].x) * 0.5,
        cy: (points[i].y + points[i + 1].y) * 0.5
      });
    }
    const endPt = points[points.length - 1];
    path.push({ x: endPt.x, y: endPt.y });

    function strokeRibbon(style, lineWidth) {
      ctx.beginPath();
      ctx.moveTo(path[0].x, path[0].y);
      for (let i = 1; i < path.length; i++) {
        const p = path[i];
        if (p.cx !== undefined) ctx.quadraticCurveTo(p.x, p.y, p.cx, p.cy);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = style;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }

    // Drop shadow
    ctx.save();
    ctx.translate(2, 4);
    ctx.globalAlpha = 0.22;
    strokeRibbon('#0f172a', 15);
    ctx.restore();

    // Woven dark strap matching warm portfolio theme
    strokeRibbon('#1c1e23', 15);
    strokeRibbon('rgba(0,0,0,0.32)', 15.6);
    strokeRibbon('#23262d', 12.5);
    strokeRibbon('rgba(255,255,255,0.08)', 2.5);

    // Subtle chevron mark along strap
    const markIdx = Math.floor(points.length * 0.45);
    const m = points[markIdx];
    const mPrev = points[markIdx - 1];
    const mNext = points[markIdx + 1];
    const angle = Math.atan2(mNext.y - mPrev.y, mNext.x - mPrev.x) + Math.PI / 2;
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.rotate(angle);
    ctx.strokeStyle = 'rgba(247,243,236,0.55)';
    ctx.lineWidth = 1.3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-3.5, 3);
    ctx.lineTo(0, -3);
    ctx.lineTo(3.5, 3);
    ctx.stroke();
    ctx.restore();
  }

  function drawClip() {
    ctx.save();
    ctx.translate(anchor.x, anchor.y - 2);
    const g = ctx.createLinearGradient(-11, -8, 11, 8);
    g.addColorStop(0, '#eef0f4');
    g.addColorStop(0.35, '#b2b6bc');
    g.addColorStop(0.65, '#7c8087');
    g.addColorStop(1, '#4b4f56');
    ctx.fillStyle = g;
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(-11, -8, 22, 15, 4);
    } else {
      ctx.rect(-11, -8, 22, 15);
    }
    ctx.fill();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.restore();

    // Small metal clasp ring where strap meets card slot
    const last = points[points.length - 1];
    ctx.save();
    ctx.translate(last.x, last.y);
    ctx.fillStyle = '#363b45';
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d8dce2';
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function positionCard() {
    const end = points[points.length - 1];
    const prev = points[points.length - 2];
    const swingAngle = reduceMotion
      ? 0
      : Math.max(-28, Math.min(28, Math.atan2(end.x - prev.x, Math.max(8, end.y - prev.y)) * (180 / Math.PI) * 0.85));

    const cardWidth = card.offsetWidth || (window.innerWidth >= 1024 ? 312 : 272);
    const tx = end.x - cardWidth * 0.5;
    const ty = end.y - 16;

    card.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${swingAngle.toFixed(2)}deg)`;
    flipper.style.transform =
      `rotateX(${tiltCurrent.x.toFixed(2)}deg) rotateY(${(flipCurrent + tiltCurrent.y).toFixed(2)}deg)`;
  }

  function renderFrame() {
    drawRope();
    drawClip();
    positionCard();
  }

  function tick() {
    raf = 0;
    if (!visible || document.hidden) return;
    const keepRunning = stepPhysics();
    renderFrame();
    if (keepRunning) {
      raf = requestAnimationFrame(tick);
    }
  }

  function wake() {
    if (!raf && visible && !document.hidden) {
      raf = requestAnimationFrame(tick);
    }
  }

  function toggleFlip() {
    flipped = !flipped;
    flipTarget = flipped ? 180 : 0;
    card.setAttribute('aria-pressed', flipped ? 'true' : 'false');
    markInteracted();
    wake();
  }

  // Give the card a gentle initial swing when scrolled into view
  let greeted = false;
  function gentleGreetSwing() {
    if (greeted || reduceMotion) return;
    greeted = true;
    const last = points[points.length - 1];
    last.oldx -= 5.2;
    wake();
  }

  card.addEventListener('pointerdown', (e) => {
    // Allow clicking social links on back face without dragging/flipping
    if (e.target.closest('a')) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    dragging = true;
    pointerId = e.pointerId;
    card.setPointerCapture(e.pointerId);
    const pos = getStagePos(e);
    downPos = { x: e.clientX, y: e.clientY };
    pointer = { x: pos.x, y: pos.y };
    lastPointer = { x: pos.x, y: pos.y };
    markInteracted();
    wake();
  });

  card.addEventListener('pointermove', (e) => {
    const rect = card.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width;
    const ry = (e.clientY - rect.top) / rect.height;

    card.style.setProperty('--mx', (rx * 100).toFixed(1) + '%');
    card.style.setProperty('--my', (ry * 100).toFixed(1) + '%');

    if (dragging && e.pointerId === pointerId) {
      const pos = getStagePos(e);
      lastPointer = { x: pointer.x, y: pointer.y };
      pointer = { x: pos.x, y: pos.y };
      clampPoint(pointer);
      wake();
    } else if (!reduceMotion) {
      tiltTarget.x = (0.5 - ry) * MAX_TILT * 2;
      tiltTarget.y = (rx - 0.5) * MAX_TILT * 2 * (flipped ? -1 : 1);
      wake();
    }
  });

  function endDrag(e) {
    if (!dragging || (pointerId !== null && e.pointerId !== pointerId)) return;
    dragging = false;
    try {
      card.releasePointerCapture(e.pointerId);
    } catch (_) { }
    pointerId = null;

    const moveDist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
    if (moveDist < TAP_THRESHOLD) {
      toggleFlip();
    } else {
      // Carry flick velocity into the lanyard end
      const last = points[points.length - 1];
      last.oldx = lastPointer.x;
      last.oldy = lastPointer.y;
      wake();
    }
  }

  card.addEventListener('pointerup', endDrag);
  card.addEventListener('pointercancel', endDrag);

  card.addEventListener('pointerenter', () => {
    hovering = true;
    card.classList.add('idcl-hovering');
    wake();
  });

  card.addEventListener('pointerleave', () => {
    hovering = false;
    card.classList.remove('idcl-hovering');
    tiltTarget.x = 0;
    tiltTarget.y = 0;
    wake();
  });

  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      if (e.target.closest('a')) return;
      e.preventDefault();
      toggleFlip();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && visible) wake();
  });

  const ro = new ResizeObserver(resize);
  ro.observe(stage);

  const io = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    if (visible) {
      resize();
      gentleGreetSwing();
      wake();
    }
  }, { threshold: 0.08 });
  io.observe(root);

  resize();
})();

/* ═══════════════════════════════════════════════════════════════
   3D HANGING PROJECTS ON A ROPE — Connected, 3D Perspective, Infinite Scroll
   - Every card's knot & vertical cord ride EXACTLY along the SVG quadratic Bezier rope
   - True 3D curved perspective (depth Z, rotateY, scale, z-index, opacity)
   - Seamless infinite modulo horizontal scrolling in both directions
   - Damped pendulum sway driven by slide velocity + hover 3D tilt
   - Lightweight auto-sleep rAF loop + IntersectionObserver pause
   ═══════════════════════════════════════════════════════════════ */
(function initHangingProjects() {
  const wrapper = document.getElementById('projectsRopeWrapper');
  const viewport = document.getElementById('projectsRopeViewport');
  const track = document.getElementById('projectsGrid');
  const prevBtn = document.getElementById('ropePrev');
  const nextBtn = document.getElementById('ropeNext');
  const hint = document.getElementById('ropeHint');

  if (!wrapper || !viewport || !track) return;

  // Move rope bar directly inside viewport so coordinate systems match pixel-for-pixel
  const ropeBar = wrapper.querySelector('.projects-rope-bar');
  if (ropeBar && ropeBar.parentElement !== viewport) {
    viewport.insertBefore(ropeBar, viewport.firstChild);
  }

  const baseItems = [...track.querySelectorAll('.hanging-item')];
  if (!baseItems.length) return;

  let activeClones = [];
  let currentFilter = 'all';

  // Exact SVG rope quadratic Bezier curve parameters:
  // viewBox="0 0 1200 64", path d="M 0 14 Q 600 54 1200 14"
  const ROPE_Y0 = 14;
  const ROPE_YCTRL = 54;
  function getRopeY(x, viewW) {
    const t = Math.max(0, Math.min(1, x / Math.max(1, viewW)));
    const inv = 1 - t;
    return inv * inv * ROPE_Y0 + 2 * inv * t * ROPE_YCTRL + t * t * ROPE_Y0;
  }

  function createItemState(el, i) {
    const state = {
      el,
      pivot: el.querySelector('.hanging-card-pivot'),
      card: el.querySelector('.project-card'),
      angle: 0,
      vel: 0,
      stiffness: 0.085 + (i % 3) * 0.012,
      damping: 0.88 + (i % 2) * 0.015,
      sensitivity: 0.68 + (i % 4) * 0.08,
      hoverOffset: (i % 2 === 0 ? 1 : -1)
    };
    if (state.card) bindCardTilt(state);
    return state;
  }

  function bindCardTilt(s) {
    s.card.addEventListener('pointermove', (e) => {
      if (dragging || reduceMotion) return;
      const r = s.card.getBoundingClientRect();
      const rx = (e.clientX - r.left) / r.width;
      const ry = (e.clientY - r.top) / r.height;
      s.card.style.setProperty('--px', (rx * 100).toFixed(1) + '%');
      s.card.style.setProperty('--py', (ry * 100).toFixed(1) + '%');
      s.card.style.setProperty('--rx', ((0.5 - ry) * 10).toFixed(2) + 'deg');
      s.card.style.setProperty('--ry', ((rx - 0.5) * 12).toFixed(2) + 'deg');
    });
    s.card.addEventListener('pointerleave', () => {
      s.card.style.setProperty('--rx', '0deg');
      s.card.style.setProperty('--ry', '0deg');
    });
  }

  // Base states for original cards
  const baseStates = baseItems.map((el, i) => createItemState(el, i));
  let activeStates = [...baseStates];
  let viewW = viewport.clientWidth || 1060;
  let cardW = 284;
  let gap = 36;
  let pitch = cardW + gap;
  let loopW = activeStates.length * pitch;
  let infinite = true;

  let scrollOffset = 0; // continuous infinite horizontal offset
  let scrollVel = 0;
  let lastOffset = 0;
  let dragging = false;
  let dragMoved = false;
  let pointerId = null;
  let startClientX = 0;
  let lastClientX = 0;
  let visible = false;
  let interacted = false;
  let introActive = false;
  let introPlayed = false;
  let raf = 0;

  function markInteracted() {
    if (!interacted) {
      interacted = true;
      if (hint) hint.classList.add('rope-hint-hidden');
    }
  }

  function updateMetrics() {
    viewW = Math.max(280, viewport.clientWidth || 1060);
    cardW = viewW <= 768 ? 256 : (window.innerWidth >= 1024 ? 332 : 284);
    gap = viewW <= 768 ? 22 : (window.innerWidth >= 1024 ? 40 : 34);
    pitch = cardW + gap;
    loopW = activeStates.length * pitch;

    // Always enable infinite scroll across ALL tabs (All, Design, Photo, Apps, Video)
    infinite = activeStates.length >= 1;

    const disableArrows = activeStates.length === 0;
    if (prevBtn) prevBtn.disabled = disableArrows;
    if (nextBtn) nextBtn.disabled = disableArrows;
  }

  function wrapCentered(val, total) {
    const half = total * 0.5;
    let r = (val + half) % total;
    if (r < 0) r += total;
    return r - half;
  }

  function swayAll(impulse) {
    if (reduceMotion) return;
    for (let i = 0; i < activeStates.length; i++) {
      activeStates[i].vel += impulse * activeStates[i].sensitivity;
    }
  }

  function render() {
    const n = activeStates.length;
    if (!n) return;
    const center = viewW * 0.5;
    const perspRange = Math.max(260, viewW * 0.56);

    for (let i = 0; i < n; i++) {
      const s = activeStates[i];
      let relX;
      if (infinite) {
        relX = wrapCentered(i * pitch + scrollOffset, loopW);
      } else {
        // Center 1–2 filtered cards cleanly along the rope
        const span = (n - 1) * pitch;
        relX = i * pitch - span * 0.5;
      }

      const cardCenterX = center + relX;
      const ropeY = getRopeY(cardCenterX, viewW);
      const tx = cardCenterX - cardW * 0.5;

      // Near-to-far 3D depth arc + camera Depth-of-Field blur:
      // Center card (focal plane) = crisp & large; cards receding far OR sweeping
      // past the foreground edge get smooth scale, depth Z, and gentle bokeh blur.
      const nd = relX / perspRange;
      const absNd = Math.abs(nd);

      // Gentle near-to-far scale curve (center ~1.04, sides recede to ~0.70)
      const scale = Math.max(0.68, 1.04 - Math.pow(absNd, 1.25) * 0.28);
      const rotY = reduceMotion ? 0 : Math.max(-32, Math.min(32, -nd * 24));
      const tz = reduceMotion ? 0 : 22 - Math.pow(Math.min(absNd, 1.5), 1.35) * 145;
      const swing = reduceMotion ? 0 : Math.max(-16, Math.min(16, s.angle));

      // Depth-of-field blur: sharp in the center focal zone, softly blurred as cards move away
      // (and slightly extra bokeh near the outer foreground edge)
      let blurPx = 0;
      if (!reduceMotion && absNd > 0.28) {
        blurPx = Math.min(4.2, (absNd - 0.28) * 3.4);
      }

      const opacity = absNd > 1.42 ? 0 : Math.max(0.38, 1 - Math.max(0, absNd - 0.58) * 0.85);
      const zIdx = Math.round(70 - absNd * 30);

      // Pin knot + string strictly in 2D on the exact SVG Bezier rope (ZERO gap at far left/right!)
      s.el.style.zIndex = String(zIdx);
      s.el.style.pointerEvents = opacity < 0.12 ? 'none' : 'auto';
      s.el.style.transform =
        `translate3d(${tx.toFixed(2)}px, ${ropeY.toFixed(2)}px, 0px) rotate(${swing.toFixed(2)}deg)`;

      // Apply 3D near-to-far perspective & gentle DoF blur to the hanging card pivot below the knot
      const target = s.pivot || s.el;
      target.style.opacity = opacity.toFixed(3);
      target.style.filter = blurPx > 0.08 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
      target.style.transform =
        `perspective(1050px) translateZ(${tz.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
    }
  }

  function step() {
    raf = 0;
    if (!visible || document.hidden) return;

    let moving = dragging;

    if (introActive) {
      // Smooth slide-in reveal from right -> left along the rope until settled at 0
      const diff = -scrollOffset;
      scrollOffset += diff * 0.085;
      if (Math.abs(diff) > 0.6) {
        moving = true;
      } else {
        scrollOffset = 0;
        introActive = false;
      }
    } else if (!dragging && infinite) {
      scrollOffset += scrollVel;
      scrollVel *= 0.93;
      if (Math.abs(scrollVel) > 0.08) {
        moving = true;
      } else {
        scrollVel = 0;
      }
    }

    // Drive pendulum swing from horizontal velocity
    const deltaX = scrollOffset - lastOffset;
    lastOffset = scrollOffset;
    if (!reduceMotion && Math.abs(deltaX) > 0.05) {
      const impulse = Math.max(-2.4, Math.min(2.4, -deltaX * 0.075));
      swayAll(impulse);
    }

    for (let i = 0; i < activeStates.length; i++) {
      const s = activeStates[i];
      if (reduceMotion) {
        s.angle = 0;
        s.vel = 0;
        continue;
      }
      s.vel += -s.angle * s.stiffness;
      s.vel *= s.damping;
      s.angle += s.vel;
      if (Math.abs(s.angle) > 0.06 || Math.abs(s.vel) > 0.06) {
        moving = true;
      } else {
        s.angle = 0;
        s.vel = 0;
      }
    }

    render();

    if (moving) {
      raf = requestAnimationFrame(step);
    }
  }

  function wake() {
    if (!raf && visible && !document.hidden) {
      raf = requestAnimationFrame(step);
    }
  }

  // Pointer drag across viewport — NEVER hijacks clicks on <a> links or <button>s!
  let captured = false;

  viewport.addEventListener('pointerdown', (e) => {
    if (!infinite) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (e.target.closest('a, button')) return;

    dragging = true;
    captured = false;
    dragMoved = false;
    pointerId = e.pointerId;
    startClientX = e.clientX;
    lastClientX = e.clientX;
    introActive = false;
    scrollVel = 0;
    wake();
  });

  viewport.addEventListener('pointermove', (e) => {
    if (!dragging || e.pointerId !== pointerId) return;
    const dx = e.clientX - lastClientX;
    lastClientX = e.clientX;

    if (!dragMoved && Math.abs(e.clientX - startClientX) > 6) {
      dragMoved = true;
      viewport.classList.add('is-dragging');
      if (!captured) {
        try {
          viewport.setPointerCapture(e.pointerId);
          captured = true;
        } catch (_) { }
      }
      markInteracted();
    }

    if (dragMoved) {
      scrollOffset += dx;
      scrollVel = dx * 0.92;
      wake();
    }
  });

  function endDrag(e) {
    if (!dragging || (pointerId !== null && e.pointerId !== pointerId)) return;
    dragging = false;
    viewport.classList.remove('is-dragging');
    if (captured) {
      try {
        viewport.releasePointerCapture(e.pointerId);
      } catch (_) { }
      captured = false;
    }
    pointerId = null;
    // Reset dragMoved shortly after click phase completes
    setTimeout(() => { dragMoved = false; }, 50);
    wake();
  }

  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);

  // Prevent accidental link open after dragging
  viewport.addEventListener('click', (e) => {
    if (dragMoved && e.target.closest('a')) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  // Horizontal wheel / Shift+wheel scrolling
  viewport.addEventListener('wheel', (e) => {
    if (!infinite) return;
    const dominantX = Math.abs(e.deltaX) > Math.abs(e.deltaY);
    if (dominantX || e.shiftKey) {
      e.preventDefault();
      const delta = dominantX ? e.deltaX : e.deltaY;
      introActive = false;
      scrollVel -= delta * 0.24;
      scrollVel = Math.max(-26, Math.min(26, scrollVel));
      markInteracted();
      wake();
    }
  }, { passive: false });

  // Infinite arrow step buttons
  function nudgeStep(dir) {
    if (!infinite) return;
    introActive = false;
    scrollVel += dir * 21.5;
    scrollVel = Math.max(-34, Math.min(34, scrollVel));
    markInteracted();
    wake();
  }

  if (prevBtn) prevBtn.addEventListener('click', () => nudgeStep(1));
  if (nextBtn) nextBtn.addEventListener('click', () => nudgeStep(-1));

  function rebuildTrackForFilter(filter) {
    currentFilter = filter;
    // Clean up previous clones
    activeClones.forEach((el) => el.remove());
    activeClones = [];

    const matchedStates = [];
    baseStates.forEach((s) => {
      const match = filter === 'all' || s.el.dataset.category === filter;
      s.el.classList.toggle('hidden', !match);
      s.angle = 0;
      s.vel = 0;
      if (match) {
        if (s.card) {
          s.card.classList.remove('reveal', 'hidden');
          s.card.classList.add('visible');
        }
        matchedStates.push(s);
      }
    });

    activeStates = [...matchedStates];

    // If a category has few cards (e.g. Design=2, Photo=1, Apps=2, Video=1),
    // clone enough copies seamlessly so infinite scroll works smoothly in every tab!
    if (matchedStates.length > 0) {
      const vw = Math.max(280, viewport.clientWidth || 1060);
      const cw = vw <= 768 ? 256 : (window.innerWidth >= 1024 ? 332 : 284);
      const gp = vw <= 768 ? 22 : (window.innerWidth >= 1024 ? 40 : 34);
      const itemPitch = cw + gp;
      const minNeeded = Math.max(6, Math.ceil((vw + itemPitch * 2) / itemPitch));

      let idx = 0;
      while (activeStates.length < minNeeded) {
        const src = matchedStates[idx % matchedStates.length];
        const clone = src.el.cloneNode(true);
        clone.classList.remove('hidden');
        clone.classList.add('is-clone');
        clone.setAttribute('aria-hidden', 'true');
        const cCard = clone.querySelector('.project-card');
        if (cCard) {
          cCard.classList.remove('reveal', 'hidden');
          cCard.classList.add('visible');
          cCard.style.animation = 'none';
        }
        track.appendChild(clone);
        activeClones.push(clone);
        activeStates.push(createItemState(clone, activeStates.length));
        idx++;
      }
    }
  }

  // Category filter integration
  window.syncHangingProjects = function (filter) {
    rebuildTrackForFilter(filter);
    introActive = false;
    scrollOffset = 0;
    scrollVel = 0;
    lastOffset = 0;
    updateMetrics();
    swayAll(1.6);
    render();
    wake();
  };

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && visible) wake();
  });

  const ro = new ResizeObserver(() => {
    rebuildTrackForFilter(currentFilter);
    updateMetrics();
    render();
  });
  ro.observe(viewport);

  const io = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    if (visible) {
      updateMetrics();
      if (!introPlayed && !reduceMotion && infinite) {
        introPlayed = true;
        // Start slightly to the right so the hanging project cards glide in from right -> left
        scrollOffset = Math.min(viewW * 0.72, 680);
        lastOffset = scrollOffset;
        introActive = true;
      }
      wake();
    }
  }, { threshold: 0.12 });
  io.observe(wrapper);

  rebuildTrackForFilter('all');
  updateMetrics();
  render();
})();
