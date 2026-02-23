/* ============================================================
   Ruthrakaran Portfolio — script.js
   Clean, modular, well-commented JavaScript
   ============================================================ */

'use strict';

/* ─────────────────────────────────────────────────────────────
   1. PARTICLE CANVAS
   Renders a subtle moving dot network on a <canvas> element
───────────────────────────────────────────────────────────── */
(function Particles() {
  const canvas = document.getElementById('canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, dots = [];

  /* Resize canvas to full viewport */
  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  /* Factory: one dot */
  function makeDot() {
    const isLight = document.documentElement.dataset.theme === 'light';
    const palette = isLight
      ? ['rgba(99,102,241,', 'rgba(139,92,246,', 'rgba(6,182,212,']
      : ['rgba(56,189,248,',  'rgba(167,139,250,', 'rgba(6,255,165,'];
    return {
      x:  Math.random() * W,
      y:  Math.random() * H,
      r:  Math.random() * 1.6 + 0.4,
      a:  Math.random() * 0.5 + 0.1,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      c:  palette[Math.floor(Math.random() * palette.length)],
    };
  }

  /* Fill the dot array */
  function populate() {
    const n = Math.min(Math.floor((W * H) / 10000), 100);
    dots = Array.from({ length: n }, makeDot);
  }

  /* Main render loop */
  function draw() {
    ctx.clearRect(0, 0, W, H);

    dots.forEach((d, i) => {
      // Move & wrap
      d.x += d.vx;
      d.y += d.vy;
      if (d.x < 0) d.x = W;
      if (d.x > W) d.x = 0;
      if (d.y < 0) d.y = H;
      if (d.y > H) d.y = 0;

      // Draw dot
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = d.c + d.a + ')';
      ctx.fill();

      // Draw connecting lines to nearby dots
      for (let j = i + 1; j < dots.length; j++) {
        const e = dots[j];
        const dist = Math.hypot(d.x - e.x, d.y - e.y);
        if (dist < 120) {
          const op = (1 - dist / 120) * 0.15;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(e.x, e.y);
          ctx.strokeStyle = d.c + op + ')';
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
    });

    requestAnimationFrame(draw);
  }

  // Init
  resize();
  populate();
  draw();

  window.addEventListener('resize', () => { resize(); populate(); }, { passive: true });
})();


/* ─────────────────────────────────────────────────────────────
   2. DARK / LIGHT THEME TOGGLE
   Persists preference in localStorage
───────────────────────────────────────────────────────────── */
(function Theme() {
  const btn  = document.getElementById('themeBtn');
  const root = document.documentElement;
  const KEY  = 'rk_theme';

  function apply(theme) {
    root.dataset.theme = theme;
    localStorage.setItem(KEY, theme);
  }

  // Load saved or default to 'dark'
  apply(localStorage.getItem(KEY) || 'dark');

  btn.addEventListener('click', () => {
    apply(root.dataset.theme === 'dark' ? 'light' : 'dark');
  });
})();


/* ─────────────────────────────────────────────────────────────
   3. STICKY NAVBAR + ACTIVE SECTION HIGHLIGHT
   Adds .stuck on scroll; marks the current section link
───────────────────────────────────────────────────────────── */
(function Nav() {
  const nav     = document.getElementById('nav');
  const links   = document.querySelectorAll('.nav-a');
  const sections = [...document.querySelectorAll('section[id]')];

  function onScroll() {
    // Sticky class
    nav.classList.toggle('stuck', window.scrollY > 20);

    // Active section detection
    let current = sections[0]?.id || '';
    sections.forEach(sec => {
      if (sec.getBoundingClientRect().top <= window.innerHeight * 0.45) {
        current = sec.id;
      }
    });

    links.forEach(a => a.classList.toggle('on', a.dataset.s === current));
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run immediately
})();


/* ─────────────────────────────────────────────────────────────
   4. MOBILE HAMBURGER MENU
───────────────────────────────────────────────────────────── */
(function Burger() {
  const btn  = document.getElementById('burger');
  const menu = document.getElementById('navMenu');

  btn.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    btn.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
  });

  // Close when a link is clicked
  menu.querySelectorAll('.nav-a').forEach(a => {
    a.addEventListener('click', () => {
      menu.classList.remove('open');
      btn.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    });
  });
})();


/* ─────────────────────────────────────────────────────────────
   5. TYPEWRITER ANIMATION
   Cycles through role strings in the hero section
───────────────────────────────────────────────────────────── */
(function Typewriter() {
  const el = document.getElementById('typed');
  if (!el) return;

  const roles = [
    'AI Engineer',
    'Data Scientist',
    'ML Developer',
    'Deep Learning Explorer',
    'Problem Solver',
  ];

  let rIdx = 0, cIdx = 0, deleting = false;

  function tick() {
    const word = roles[rIdx];

    if (!deleting) {
      // Typing forward
      el.textContent = word.slice(0, cIdx);
      cIdx++;
      if (cIdx > word.length) {
        // Pause then start deleting
        deleting = true;
        setTimeout(tick, 1800);
        return;
      }
    } else {
      // Erasing
      el.textContent = word.slice(0, cIdx);
      cIdx--;
      if (cIdx < 0) {
        // Move to next word
        deleting = false;
        rIdx = (rIdx + 1) % roles.length;
        cIdx = 0;
        setTimeout(tick, 250);
        return;
      }
    }

    // Speed: faster deleting, slower typing
    setTimeout(tick, deleting ? 40 : 85);
  }

  tick();
})();


/* ─────────────────────────────────────────────────────────────
   6. HERO COUNTER ANIMATION
   Counts up stat numbers once on first scroll / load
───────────────────────────────────────────────────────────── */
(function Counters() {
  const counters = document.querySelectorAll('.hstat-n[data-target]');
  let started = false;

  function runCounters() {
    if (started) return;
    started = true;

    counters.forEach(el => {
      const target = parseInt(el.dataset.target, 10);
      let count = 0;
      const step = Math.max(1, Math.ceil(target / 40));

      function inc() {
        count = Math.min(count + step, target);
        el.textContent = count;
        if (count < target) requestAnimationFrame(inc);
      }
      inc();
    });
  }

  // Trigger on first scroll or immediately if already scrolled
  if (window.scrollY > 0) { runCounters(); }
  window.addEventListener('scroll', runCounters, { once: true, passive: true });
})();


/* ─────────────────────────────────────────────────────────────
   7. SCROLL REVEAL ANIMATIONS
   Observes .reveal elements and adds .in when visible
───────────────────────────────────────────────────────────── */
(function Reveal() {
  const items = document.querySelectorAll('.reveal');

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        obs.unobserve(e.target); // animate only once
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  items.forEach(el => obs.observe(el));
})();


/* ─────────────────────────────────────────────────────────────
   8. SKILL PROGRESS BARS
   Fills bars when they enter the viewport (once)
───────────────────────────────────────────────────────────── */
(function SkillBars() {
  const fills = document.querySelectorAll('.sb-fill[data-w]');

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        // RAF ensures CSS transition plays
        requestAnimationFrame(() => {
          e.target.style.width = e.target.dataset.w + '%';
        });
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });

  fills.forEach(f => obs.observe(f));
})();


/* ─────────────────────────────────────────────────────────────
   9. BACK TO TOP BUTTON
───────────────────────────────────────────────────────────── */
(function BackToTop() {
  const btn = document.getElementById('btt');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 420);
  }, { passive: true });

  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();


/* ─────────────────────────────────────────────────────────────
   10. SMOOTH SCROLL (anchor links)
   Accounts for fixed navbar height
───────────────────────────────────────────────────────────── */
(function SmoothScroll() {
  const navH = () => document.getElementById('nav')?.offsetHeight || 68;

  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - navH();
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();


/* ─────────────────────────────────────────────────────────────
   11. FOOTER YEAR
───────────────────────────────────────────────────────────── */
(function Year() {
  const el = document.getElementById('yr');
  if (el) el.textContent = new Date().getFullYear();
})();
