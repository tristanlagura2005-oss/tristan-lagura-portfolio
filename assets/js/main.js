/* Tristan Lagura portfolio: progressive enhancement only.
   Without this file the page still works: nav links wrap, case studies show inline. */
(() => {
  'use strict';

  const root = document.documentElement;

  /* ---------- Mobile navigation ---------- */
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  const toggleIcon = toggle && toggle.querySelector('use');
  const toggleLabel = toggle && toggle.querySelector('.nav-toggle-label');

  function setNav(open) {
    if (!toggle || !nav) return;
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (toggleIcon) toggleIcon.setAttribute('href', open ? '#i-close' : '#i-menu');
    if (toggleLabel) toggleLabel.textContent = open ? 'Close' : 'Menu';
  }
  const navOpen = () => toggle && toggle.getAttribute('aria-expanded') === 'true';

  if (toggle && nav) {
    toggle.addEventListener('click', () => setNav(!navOpen()));
    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) setNav(false);
    });
    document.addEventListener('click', (event) => {
      if (navOpen() && !nav.contains(event.target) && !toggle.contains(event.target)) setNav(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navOpen()) {
        setNav(false);
        toggle.focus();
      }
    });
    window.matchMedia('(min-width: 900px)').addEventListener('change', (event) => {
      if (event.matches) setNav(false);
    });
  }

  /* ---------- Current section in nav ---------- */
  const navLinks = nav ? [...nav.querySelectorAll('a[href^="#"]')] : [];
  const tracked = navLinks
    .map((link) => document.getElementById(link.getAttribute('href').slice(1)))
    .filter(Boolean);

  if ('IntersectionObserver' in window && tracked.length) {
    // Sections currently crossing the middle band of the viewport. When none
    // do (for example back at the hero), no nav link is marked current.
    const inBand = new Set();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) inBand.add(entry.target);
        else inBand.delete(entry.target);
      });
      const current = tracked.find((section) => inBand.has(section));
      navLinks.forEach((link) => {
        if (current && link.getAttribute('href') === `#${current.id}`) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    tracked.forEach((section) => io.observe(section));
  }

  /* ---------- Case study dialogs ---------- */
  const dialogs = new Map();
  document.querySelectorAll('dialog.case').forEach((d) => dialogs.set(d.id, d));
  const canModal = typeof HTMLDialogElement === 'function' && 'showModal' in HTMLDialogElement.prototype;
  let lastTrigger = null;

  const focusables = (container) => [...container.querySelectorAll(
    'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
  )].filter((el) => el.getClientRects().length > 0);

  function openCase(id, trigger) {
    const dialog = dialogs.get(id);
    if (!dialog || !canModal || dialog.open) return false;
    dialogs.forEach((d) => { if (d.open) d.close(); });
    lastTrigger = trigger || document.querySelector(`.work-card [data-case-open="${id}"]`);
    setNav(false);
    dialog.showModal();
    root.classList.add('is-locked');
    dialog.scrollTop = 0;
    const close = dialog.querySelector('[data-case-close]');
    if (close) close.focus();
    if (location.hash !== `#${id}`) history.replaceState(null, '', `#${id}`);
    return true;
  }

  if (canModal) {
    document.addEventListener('click', (event) => {
      const trigger = event.target.closest('[data-case-open]');
      if (!trigger) return;
      if (openCase(trigger.dataset.caseOpen, trigger)) event.preventDefault();
    });

    dialogs.forEach((dialog) => {
      dialog.querySelectorAll('[data-case-close]').forEach((btn) => {
        btn.addEventListener('click', () => dialog.close());
      });

      // Click on the backdrop (outside the sheet) closes.
      dialog.addEventListener('click', (event) => {
        if (event.target === dialog) dialog.close();
      });

      // Keep Tab inside the open dialog.
      dialog.addEventListener('keydown', (event) => {
        if (event.key !== 'Tab') return;
        const items = focusables(dialog);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      });

      dialog.addEventListener('close', () => {
        if (![...dialogs.values()].some((d) => d.open)) root.classList.remove('is-locked');
        if (location.hash === `#${dialog.id}`) {
          history.replaceState(null, '', location.pathname + location.search);
        }
        const trigger = lastTrigger;
        lastTrigger = null;
        if (trigger && document.contains(trigger)) trigger.focus({ preventScroll: false });
      });
    });

    // Deep links such as ...#case-shopify-catalog open the matching case study.
    const openFromHash = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      if (dialogs.has(id)) openCase(id);
    };
    window.addEventListener('hashchange', openFromHash);
    openFromHash();
  } else {
    // Very old browsers: show case studies inline like the no-JS version.
    root.classList.remove('js');
    root.classList.add('no-js');
  }

  /* ---------- Header gets a background once the page scrolls ---------- */
  const header = document.querySelector('.site-header');
  if (header) {
    // Read scroll position once per frame, never during startup layout.
    let queued = false;
    const update = () => { queued = false; header.classList.toggle('is-scrolled', window.scrollY > 8); };
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Product field: one square for each of the 37,000 products ----------
     Starts scattered and sorts itself the first time it is seen. The button
     mixes and re-sorts. With reduced motion it is simply drawn in order. */
  const field = document.querySelector('[data-product-field]');
  const sortButton = document.querySelector('[data-sort-toggle]');
  const ctx = field && field.getContext && field.getContext('2d');

  if (ctx) {
    const COUNT = 37000;
    const DURATION = 2400;
    const COLORS = ['#e1ecd5', '#dfdcb9', '#dfc99b', '#e2b17f', '#e09a5e', '#dd8143', '#e0642a', '#d94a12'];
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const scatter = new Uint32Array(COUNT); // cell each product sits in when mixed
    const lag = new Float32Array(COUNT);    // small per-product delay
    for (let i = 0; i < COUNT; i++) { scatter[i] = i; lag[i] = Math.random(); }
    const shuffle = () => {
      for (let i = COUNT - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const t = scatter[i]; scatter[i] = scatter[j]; scatter[j] = t;
      }
    };
    shuffle();

    let pitch = 4, rows = 1, frame = 0;
    let progress = still.matches ? 1 : 0; // 0 mixed, 1 in order
    let sorted = still.matches;

    // Writing pixels directly keeps 37,000 moving squares smooth on modest phones.
    let image = null, pixels = null;
    const rgba = COLORS.map((hex) => {
      const n = parseInt(hex.slice(1), 16);
      return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0;
    });

    function draw() {
      const size = Math.max(1, Math.round(pitch * 0.76));
      const width = field.width;
      const perColor = COUNT / COLORS.length;
      pixels.fill(0);
      for (let i = 0; i < COUNT; i++) {
        let t = progress * 1.7 - (i / COUNT) * 0.5 - lag[i] * 0.2;
        t = t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
        const from = scatter[i];
        const x0 = (from / rows) | 0, y0 = from % rows;
        const x1 = (i / rows) | 0, y1 = i % rows;
        const x = ((x0 + (x1 - x0) * t) * pitch) | 0;
        const y = ((y0 + (y1 - y0) * t) * pitch) | 0;
        const color = rgba[(i / perColor) | 0];
        for (let row = 0; row < size; row++) {
          const at = (y + row) * width + x;
          for (let col = 0; col < size; col++) pixels[at + col] = color;
        }
      }
      ctx.putImageData(image, 0, 0);
    }

    function layout() {
      const width = field.clientWidth;
      if (!width) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const w = Math.round(width * dpr);
      const ratio = width < 600 ? 1.05 : 0.26; // height wanted, relative to width
      pitch = Math.max(2, Math.round(Math.sqrt((w * w * ratio) / COUNT)));
      const cols = Math.floor(w / pitch);
      rows = Math.ceil(COUNT / cols);
      field.width = cols * pitch;
      field.height = rows * pitch;
      image = ctx.createImageData(field.width, field.height);
      pixels = new Uint32Array(image.data.buffer);
      draw();
    }

    function run(toSorted) {
      sorted = toSorted;
      if (sortButton) sortButton.textContent = sorted ? 'Mix them up' : 'Put them in order';
      cancelAnimationFrame(frame);
      if (still.matches) { progress = sorted ? 1 : 0; draw(); return; }
      let last = 0;
      const step = (now) => {
        const dt = last ? Math.min(now - last, 120) : 0;
        last = now;
        progress = Math.min(1, Math.max(0, progress + (sorted ? dt : -dt * 1.6) / DURATION));
        draw();
        if (progress !== (sorted ? 1 : 0)) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }

    let lastWidth = 0;
    const onResize = () => {
      if (field.clientWidth !== lastWidth) { lastWidth = field.clientWidth; layout(); }
    };
    onResize();
    window.addEventListener('resize', onResize);

    if (sortButton) {
      sortButton.hidden = false;
      sortButton.textContent = sorted ? 'Mix them up' : 'Put them in order';
      sortButton.addEventListener('click', () => {
        if (sorted && progress === 1) shuffle();
        run(!sorted);
      });
    }
    if (!sorted) {
      if ('IntersectionObserver' in window) {
        const seen = new IntersectionObserver((entries) => {
          if (entries.some((entry) => entry.isIntersecting)) { seen.disconnect(); if (!sorted) run(true); }
        }, { threshold: 0.45 });
        seen.observe(field);
      } else run(true);
    }
  }

  /* ---------- Footer year ---------- */
  const year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
})();
