(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var header = document.querySelector('header');
  var toTop = document.querySelector('.to-top');
  var btn = document.querySelector('.menu-btn');
  var nav = document.querySelector('.navigation');

  /* Header shrinks and back-to-top appears once you scroll */
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('scrolled', y > 40);
    toTop.classList.toggle('show', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });

  /* Mobile menu */
  function closeMenu() {
    nav.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
  }
  btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') closeMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* Highlight the menu link of the section you are reading, and fade elements in on scroll */
  if ('IntersectionObserver' in window) {
    var links = [].slice.call(nav.querySelectorAll('a'));
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) {
          a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (a) {
      var s = document.querySelector(a.getAttribute('href'));
      if (s) spy.observe(s);
    });

    var items = document.querySelectorAll('.title, .card, .project-card, .contact-form');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-visible');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.15 });
    items.forEach(function (el) { el.classList.add('reveal'); io.observe(el); });
  }

  /* Typing effect for the job title (static text if the visitor prefers less motion) */
  var typed = document.querySelector('.typed');
  if (typed && !reduce) {
    var words = typed.getAttribute('data-words').split('|');
    var wi = 0, ci = 0, deleting = false;
    (function tick() {
      var w = words[wi];
      typed.textContent = w.slice(0, ci);
      if (!deleting && ci < w.length) { ci++; setTimeout(tick, 90); }
      else if (!deleting) { deleting = true; setTimeout(tick, 1400); }
      else if (ci > 0) { ci--; setTimeout(tick, 45); }
      else { deleting = false; wi = (wi + 1) % words.length; setTimeout(tick, 300); }
    })();
  }

  /* Contact form: validates, then opens the visitor's email app with the message filled in */
  var form = document.getElementById('contactForm');
  if (form) {
    var status = form.querySelector('.form-status');
    var rules = [
      ['cf-name', function (v) { return v.length > 0; }, 'Please enter your name.'],
      ['cf-email', function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }, 'Please enter a valid email address.'],
      ['cf-msg', function (v) { return v.length >= 10; }, 'Please write a short message (at least 10 characters).']
    ];
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true, vals = {};
      rules.forEach(function (r) {
        var el = document.getElementById(r[0]);
        var v = el.value.trim();
        var good = r[1](v);
        vals[r[0]] = v;
        el.setAttribute('aria-invalid', String(!good));
        el.parentNode.querySelector('.err').textContent = good ? '' : r[2];
        if (!good) ok = false;
      });
      if (!ok) { status.textContent = 'Please fix the highlighted fields.'; return; }
      var body = 'Name: ' + vals['cf-name'] + '\nEmail: ' + vals['cf-email'] + '\n\n' + vals['cf-msg'];
      window.location.href = 'mailto:virusx445@gmail.com?subject=' +
        encodeURIComponent('Portfolio inquiry from ' + vals['cf-name']) + '&body=' + encodeURIComponent(body);
      status.textContent = 'Opening your email app. If nothing opens, write to virusx445@gmail.com directly.';
    });
  }
})();
