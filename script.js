/* ==========================================================================
   לבנת קצב – interactivity, scroll animations, accessibility
   ========================================================================== */

(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));

  // ---------- Header shadow on scroll ----------
  const header = $('#header');
  const onScroll = () => {
    if (window.scrollY > 30) header.classList.add('scrolled');
    else header.classList.remove('scrolled');

    const toTop = $('#toTop');
    if (window.scrollY > 600) toTop.classList.add('show');
    else toTop.classList.remove('show');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Mobile nav ----------
  const navToggle = $('#navToggle');
  const mobileNav = $('#mobileNav');
  const closeNav = () => {
    navToggle.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    mobileNav.classList.remove('is-open');
    mobileNav.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };
  const openNav = () => {
    navToggle.classList.add('is-open');
    navToggle.setAttribute('aria-expanded', 'true');
    mobileNav.classList.add('is-open');
    mobileNav.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };
  navToggle?.addEventListener('click', () => {
    if (mobileNav.classList.contains('is-open')) closeNav();
    else openNav();
  });
  $$('a[data-mobile]').forEach(a => a.addEventListener('click', closeNav));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeNav(); });

  // ---------- Reveal on scroll ----------
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const delay = parseInt(el.dataset.delay || '0', 10);
          setTimeout(() => el.classList.add('in'), delay);
          io.unobserve(el);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  // ---------- Active nav link on scroll ----------
  const sections = $$('main section[id]');
  const navLinks = $$('.nav-list a');
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === '#' + id);
          });
        }
      });
    }, { threshold: 0.45 });
    sections.forEach(s => spy.observe(s));
  }

  // ---------- Counter animation ----------
  const counters = $$('[data-count]');
  const animateCount = (el) => {
    const target = parseInt(el.dataset.count, 10);
    const duration = 1800;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const value = Math.floor(eased * target);
      el.textContent = value.toLocaleString('he-IL');
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = target.toLocaleString('he-IL');
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window && !reduceMotion) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { animateCount(entry.target); cio.unobserve(entry.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(c => cio.observe(c));
  } else {
    counters.forEach(c => { c.textContent = parseInt(c.dataset.count, 10).toLocaleString('he-IL'); });
  }

  // ---------- 3D tilt on cards (desktop, mouse only) ----------
  const tiltEls = $$('.tilt');
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;
  if (isFinePointer && !reduceMotion) {
    tiltEls.forEach(el => {
      const max = 8;
      let rect = null;
      const onEnter = () => { rect = el.getBoundingClientRect(); };
      const onMove = (e) => {
        if (!rect) rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.transform = `perspective(1000px) rotateY(${x * max}deg) rotateX(${-y * max}deg)`;
      };
      const onLeave = () => {
        el.style.transform = '';
        rect = null;
      };
      el.addEventListener('mouseenter', onEnter);
      el.addEventListener('mousemove', onMove);
      el.addEventListener('mouseleave', onLeave);
    });
  }

  // ---------- Hero parallax (subtle) ----------
  const heroImage = $('.hero-image');
  if (heroImage && !reduceMotion) {
    let raf = 0;
    const update = () => {
      const y = window.scrollY;
      heroImage.style.transform = `scale(1.05) translate3d(0, ${y * 0.18}px, 0)`;
      raf = 0;
    };
    window.addEventListener('scroll', () => {
      if (!raf) raf = requestAnimationFrame(update);
    }, { passive: true });
  }

  // ---------- Smooth scroll for in-page links (with header offset) ----------
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (!href || href === '#' || href.length < 2) return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });

  // ---------- Back to top ----------
  $('#toTop')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  // ---------- Footer year ----------
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---------- Contact form ----------
  const form = $('#contactForm');
  const status = $('#formStatus');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    status.classList.remove('is-success', 'is-error');

    if (!form.checkValidity()) {
      status.textContent = 'נא למלא את כל השדות הנדרשים בצורה תקינה.';
      status.classList.add('is-error');
      return;
    }

    const data = new FormData(form);
    const name = data.get('name')?.toString().trim();
    const phone = data.get('phone')?.toString().trim();
    const type = data.get('type');
    const date = data.get('date');
    const message = data.get('message')?.toString().trim();

    let msg = `היי לבנת! אשמח לתאם איפור.\n\nשם: ${name}\nטלפון: ${phone}\nסוג אירוע: ${type}`;
    if (date) msg += `\nתאריך: ${date}`;
    if (message) msg += `\nהערה: ${message}`;

    const url = `https://wa.me/972587120366?text=${encodeURIComponent(msg)}`;
    status.textContent = 'מעבירה אותך לוואטסאפ להשלמת התיאום…';
    status.classList.add('is-success');

    setTimeout(() => {
      window.open(url, '_blank', 'noopener');
      form.reset();
    }, 600);
  });

  // ---------- Set current year for SEO consistency ----------
  document.documentElement.setAttribute('data-ready', 'true');

})();
