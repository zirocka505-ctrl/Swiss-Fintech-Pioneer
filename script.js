/**
 * VaultAG · script.js
 * Pure vanilla JS — no frameworks, no dependencies.
 * Loaded with `defer` — runs after HTML is parsed.
 */

'use strict';

/* ────────────────────────────────────────────────────────────────
   Utilities
──────────────────────────────────────────────────────────────── */
const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

function debounce(fn, ms) {
  let t;
  return function () { clearTimeout(t); t = setTimeout(() => fn.apply(this, arguments), ms); };
}

/* ────────────────────────────────────────────────────────────────
   1. STICKY HEADER — adds scrolled class for background blur
──────────────────────────────────────────────────────────────── */
function initHeader() {
  const header = $('#site-header');
  if (!header) return;

  const update = debounce(function () {
    header.classList.toggle('scrolled', window.scrollY > 24);
  }, 40);

  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* ────────────────────────────────────────────────────────────────
   2. ACTIVE NAV LINKS — highlight based on scroll position
──────────────────────────────────────────────────────────────── */
function initActiveNav() {
  const sections = $$('section[id]');
  const links    = $$('.nav-link');
  if (!sections.length || !links.length) return;

  const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        links.forEach(function (link) {
          link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
        });
      }
    });
  }, { rootMargin: '-30% 0px -60% 0px' });

  sections.forEach(function (s) { io.observe(s); });
}

/* ────────────────────────────────────────────────────────────────
   3. MOBILE HAMBURGER MENU TOGGLE
──────────────────────────────────────────────────────────────── */
function initHamburger() {
  const burger = $('#hamburger');
  const menu   = $('#nav-menu');
  if (!burger || !menu) return;

  var isOpen = false;

  function open() {
    isOpen = true;
    burger.classList.add('open');
    burger.setAttribute('aria-expanded', 'true');
    menu.classList.add('mobile-open');
    document.body.style.overflow = 'hidden';

    // Inject mobile action buttons if not already present
    var existing = menu.querySelector('.mobile-actions');
    if (!existing) {
      var actionsDiv = document.createElement('div');
      actionsDiv.className = 'mobile-actions';
      actionsDiv.innerHTML =
        '<button class="btn btn-outline btn-sm" id="mobile-login">Log in</button>' +
        '<button class="btn btn-gold btn-sm" id="mobile-demo">Try Demo</button>';
      menu.appendChild(actionsDiv);

      actionsDiv.querySelector('#mobile-login').addEventListener('click', function () {
        close();
        setTimeout(openLoginModal, 160);
      });
      actionsDiv.querySelector('#mobile-demo').addEventListener('click', function () {
        close();
        smoothScrollTo('#features');
      });
    }
  }

  function close() {
    isOpen = false;
    burger.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    menu.classList.remove('mobile-open');
    document.body.style.overflow = '';
  }

  burger.addEventListener('click', function () { isOpen ? close() : open(); });

  // Close when any nav link clicked
  menu.addEventListener('click', function (e) {
    if (e.target.classList.contains('nav-link')) close();
  });

  // Close on outside click
  document.addEventListener('click', function (e) {
    if (isOpen && !$('#site-header').contains(e.target)) close();
  });

  // Close on Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen) close();
  });
}

/* ────────────────────────────────────────────────────────────────
   4. SMOOTH SCROLL — for all anchor links and data-target buttons
──────────────────────────────────────────────────────────────── */
function smoothScrollTo(selector) {
  var target = $(selector);
  if (!target) return;
  var headerH = ($('#site-header') || {}).offsetHeight || 64;
  window.scrollTo({
    top: target.getBoundingClientRect().top + window.scrollY - headerH - 8,
    behavior: 'smooth'
  });
}

function initSmoothScroll() {
  document.addEventListener('click', function (e) {
    var anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;
    var href = anchor.getAttribute('href');
    if (href === '#' || href.length < 2) return;
    e.preventDefault();
    smoothScrollTo(href);
  });
}

function initDemoButtons() {
  var hero  = $('#hero-demo');
  var nav   = $('#btn-demo');
  var about = $('#about-careers');

  if (hero) hero.addEventListener('click', function () { smoothScrollTo('#features'); });
  if (nav)  nav.addEventListener('click',  function () { smoothScrollTo('#features'); });
  if (about) about.addEventListener('click', openCareersInfo);
}

/* ────────────────────────────────────────────────────────────────
   5. FADE-IN ON SCROLL — IntersectionObserver reveals elements
──────────────────────────────────────────────────────────────── */
function initScrollReveal() {
  var els = $$('.scroll-reveal');
  if (!els.length) return;

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -56px 0px', threshold: 0.08 });

  els.forEach(function (el) { io.observe(el); });
}

/* ────────────────────────────────────────────────────────────────
   6. COUNT-UP ANIMATION for statistics
──────────────────────────────────────────────────────────────── */
function initCountUp() {
  var counters = $$('.count[data-target]');
  if (!counters.length) return;

  function ease(t) { return 1 - Math.pow(1 - t, 3); }

  function animateCounter(el) {
    var target   = parseFloat(el.dataset.target);
    var suffix   = el.dataset.suffix || '';
    var decimals = parseInt(el.dataset.dec  || '0', 10);
    var start    = performance.now();
    var duration = 2200;

    function tick(now) {
      var progress = Math.min((now - start) / duration, 1);
      var value    = target * ease(progress);
      el.textContent = (decimals > 0 ? value.toFixed(decimals) : Math.floor(value)) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(function (el) { io.observe(el); });
}

/* ────────────────────────────────────────────────────────────────
   7. LOGIN MODAL
──────────────────────────────────────────────────────────────── */
function openLoginModal() {
  var modal = $('#login-modal');
  if (!modal) return;
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  setTimeout(function () { var e = $('#l-email'); if (e) e.focus(); }, 80);
}

function closeLoginModal() {
  var modal = $('#login-modal');
  if (!modal) return;
  modal.hidden = true;
  document.body.style.overflow = '';
  var form = $('#login-form');
  var msg  = $('#login-msg');
  if (form) form.reset();
  if (msg)  msg.hidden = true;
}

function initLoginModal() {
  var modal   = $('#login-modal');
  var closeBtn = $('#login-close');
  var navBtn   = $('#btn-login');
  var form     = $('#login-form');
  var msg      = $('#login-msg');
  if (!modal) return;

  if (navBtn)   navBtn.addEventListener('click', openLoginModal);
  if (closeBtn) closeBtn.addEventListener('click', closeLoginModal);

  modal.addEventListener('click', function (e) { if (e.target === modal) closeLoginModal(); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) closeLoginModal();
  });

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = ($('#l-email') || {}).value || '';
      var pass  = ($('#l-pass')  || {}).value || '';

      if (!email || !pass) {
        msg.textContent = 'Please enter your email and password.';
        msg.hidden = false;
        return;
      }
      msg.hidden = true;
      var btn = form.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.textContent = 'Signing in…'; }

      setTimeout(function () {
        msg.textContent = 'Demo mode — no live authentication configured. Contact your administrator.';
        msg.hidden = false;
        if (btn) { btn.disabled = false; btn.textContent = 'Sign in securely'; }
      }, 1200);
    });
  }
}

/* ────────────────────────────────────────────────────────────────
   8. FEATURE DETAIL MODAL — opens when any feat-card is clicked
──────────────────────────────────────────────────────────────── */
function initFeatureModal() {
  var modal    = $('#feat-modal');
  var closeBtn = $('#feat-close');
  if (!modal) return;

  function openFeat(card) {
    var title   = card.dataset.title || '';
    var tag     = card.dataset.tag   || '';
    var bullets = (card.dataset.bullets || '').split('|').filter(Boolean);
    var stat    = card.dataset.stat    || '';
    var statLbl = card.dataset.statLbl || '';

    $('#feat-modal-title').textContent = title;
    $('#feat-modal-tag').textContent   = tag;
    $('#feat-stat-val').innerHTML      = stat;
    $('#feat-stat-lbl').textContent    = statLbl;
    $('#feat-modal-cta').href = 'mailto:contact@vaultag.ch?subject=' + encodeURIComponent('Enquiry: ' + title);

    var list = $('#feat-modal-list');
    list.innerHTML = bullets.map(function (b) { return '<li>' + b + '</li>'; }).join('');

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeFeat() {
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  $$('.feat-card').forEach(function (card) {
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.addEventListener('click', function () { openFeat(card); });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openFeat(card); }
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeFeat);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeFeat(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) closeFeat();
  });
}

/* ────────────────────────────────────────────────────────────────
   9. CAREERS — simple informational alert
──────────────────────────────────────────────────────────────── */
function openCareersInfo() {
  window.location.href = 'mailto:careers@vaultag.ch?subject=Career Enquiry — VaultAG';
}

/* ────────────────────────────────────────────────────────────────
   10. CTA FORM
──────────────────────────────────────────────────────────────── */
function initCtaForm() {
  var form    = $('#cta-form');
  var row     = $('#cta-row');
  var success = $('#cta-success');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var input = $('#cta-email');
    if (!input || !input.value.includes('@')) {
      if (input) { input.style.borderColor = '#ef4444'; setTimeout(function () { input.style.borderColor = ''; }, 2000); }
      return;
    }
    if (row)     row.hidden = true;
    if (success) success.hidden = false;
  });
}

/* ────────────────────────────────────────────────────────────────
   11. NEWSLETTER FORM
──────────────────────────────────────────────────────────────── */
function initNewsletter() {
  var form = $('#nl-form');
  if (!form) return;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var btn   = form.querySelector('button');
    var input = form.querySelector('input');
    if (btn)   { btn.textContent = '✓ Subscribed'; btn.disabled = true; }
    if (input) input.disabled = true;
  });
}

/* ────────────────────────────────────────────────────────────────
   12. COOKIE BANNER
──────────────────────────────────────────────────────────────── */
function initCookieBanner() {
  var KEY     = 'vaultag_cookies_v1';
  var banner  = $('#cookie-banner');
  var reopen  = $('#reopen-cookies');
  if (!banner) return;

  function dismiss() {
    banner.classList.add('hidden');
  }

  function show() {
    banner.classList.remove('hidden');
  }

  function accept(level) {
    try { localStorage.setItem(KEY, JSON.stringify({ level: level, date: new Date().toISOString() })); } catch (e) { /* private browsing */ }
    dismiss();
  }

  // Show after 1.5s if not previously dismissed
  var stored;
  try { stored = localStorage.getItem(KEY); } catch (e) { stored = null; }
  if (!stored) setTimeout(show, 1500);
  else banner.classList.add('hidden');

  var acceptBtn  = $('#cookie-accept');
  var declineBtn = $('#cookie-decline');
  if (acceptBtn)  acceptBtn.addEventListener('click',  function () { accept('all'); });
  if (declineBtn) declineBtn.addEventListener('click', function () { accept('essential'); });
  if (reopen)     reopen.addEventListener('click',     show);
}

/* ────────────────────────────────────────────────────────────────
   INIT — runs after DOM ready (script has defer)
──────────────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', function () {
  initHeader();
  initActiveNav();
  initHamburger();
  initSmoothScroll();
  initDemoButtons();
  initScrollReveal();
  initCountUp();
  initLoginModal();
  initFeatureModal();
  initCtaForm();
  initNewsletter();
  initCookieBanner();
});
