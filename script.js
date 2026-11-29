(function () {
  'use strict';

  var PHONE = '916260481748';
  document.documentElement.classList.add('js');

  function waLink(text) {
    return 'https://wa.me/' + PHONE + (text ? '?text=' + encodeURIComponent(text) : '');
  }

  function rupees(n) {
    return '₹' + Math.round(n).toLocaleString('en-IN');
  }

  /* ---------- Nav ---------- */
  var nav = document.getElementById('nav');
  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');

  function onScroll() {
    nav.classList.toggle('is-scrolled', window.scrollY > 12);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function setMenu(open) {
    links.classList.toggle('is-open', open);
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'मेनू बंद करें' : 'मेनू खोलें');
  }
  toggle.addEventListener('click', function () {
    setMenu(!links.classList.contains('is-open'));
  });
  links.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMenu(false);
  });

  /* ---------- Buttons that open WhatsApp with a ready message ---------- */
  document.querySelectorAll('[data-wa]').forEach(function (a) {
    a.href = waLink(a.dataset.wa);
  });

  /* ---------- Reveal on scroll ---------- */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    items.forEach(function (el) {
      // stagger siblings that reveal together (cards, steps, points)
      var sibs = Array.prototype.filter.call(el.parentElement.children, function (c) {
        return c.classList.contains('reveal');
      });
      el.style.setProperty('--d', Math.min(sibs.indexOf(el), 4) * 90 + 'ms');
      io.observe(el);
    });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- EMI calculator ---------- */
  var amt = document.getElementById('amt');
  var rate = document.getElementById('rate');
  var months = document.getElementById('months');
  var donut = document.getElementById('donut');
  var emiWa = document.getElementById('emiWa');

  function fill(input) {
    var p = (input.value - input.min) / (input.max - input.min) * 100;
    input.style.setProperty('--p', p + '%');
  }

  function calc() {
    var P = Number(amt.value);
    var annual = Number(rate.value);
    var n = Number(months.value);
    var r = annual / 12 / 100;
    var pow = Math.pow(1 + r, n);
    var emi = r === 0 ? P / n : P * r * pow / (pow - 1);
    var total = emi * n;
    var interest = total - P;

    document.getElementById('amtOut').textContent = rupees(P);
    document.getElementById('rateOut').textContent = annual + '%';
    document.getElementById('monthsOut').textContent = n + ' महीने';
    document.getElementById('emiOut').textContent = rupees(emi);
    document.getElementById('principalOut').textContent = rupees(P);
    document.getElementById('interestOut').textContent = rupees(interest);
    document.getElementById('totalOut').textContent = rupees(total);

    donut.style.setProperty('--deg', (P / total * 360).toFixed(1) + 'deg');
    [amt, rate, months].forEach(fill);

    emiWa.href = waLink(
      'नमस्ते, मुझे गाड़ी के लिए फाइनेंस चाहिए।\n' +
      'लोन की रकम: ' + rupees(P) + '\n' +
      'समय: ' + n + ' महीने\n' +
      'कृपया किस्त की जानकारी दें।'
    );
  }
  [amt, rate, months].forEach(function (el) { el.addEventListener('input', calc); });
  calc();

  /* ---------- Enquiry form -> WhatsApp ---------- */
  var INTENT = {
    buy: 'मुझे गाड़ी खरीदनी है।',
    sell: 'मुझे अपनी गाड़ी बेचनी है।',
    finance: 'मुझे गाड़ी के लिए फाइनेंस चाहिए।'
  };
  var form = document.getElementById('enquiry');
  var error = document.getElementById('formError');
  var phone = document.getElementById('phone');

  phone.addEventListener('input', function () {
    phone.value = phone.value.replace(/\D/g, '').slice(0, 10);
  });

  function fail(msg, field) {
    error.textContent = msg;
    error.hidden = false;
    field.focus();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.elements.name.value.trim();
    var number = phone.value.trim();

    if (!name) return fail('कृपया अपना नाम लिखें।', form.elements.name);
    if (!/^[6-9]\d{9}$/.test(number)) return fail('कृपया 10 अंकों का सही मोबाइल नंबर लिखें।', phone);
    error.hidden = true;

    var text = 'नमस्ते, मेरा नाम ' + name + ' है।\n' +
      INTENT[form.elements.intent.value] + '\n' +
      'मेरा मोबाइल नंबर: ' + number;
    window.open(waLink(text), '_blank', 'noopener');
  });

  /* ---------- Footer year ---------- */
  document.getElementById('year').textContent = new Date().getFullYear();
})();
