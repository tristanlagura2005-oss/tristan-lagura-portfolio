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
    window.matchMedia('(min-width: 960px)').addEventListener('change', (event) => {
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

  /* ---------- Header border once the page scrolls ---------- */
  const header = document.querySelector('.site-header');
  if (header) {
    // Read scroll position once per frame, never during startup layout.
    let queued = false;
    const update = () => { queued = false; header.classList.toggle('is-scrolled', window.scrollY > 8); };
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Footer year ---------- */
  const year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
})();
