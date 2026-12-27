/* ==========================================================
   Astha Bazar — static build helpers
   - Product search (live suggestions + search.html results)
   - Client-side sort & price filter on listing pages
   - Contact / Dealer / Order-track forms -> WhatsApp message
   - Mobile sticky "Call / WhatsApp" bar on product pages
   No dependencies. Works from a web host or opened locally.
   ========================================================== */
(function () {
  'use strict';

  var WA_NUMBER = '8801917275850';
  var PHONE = '09617117711';
  var PRODUCTS = window.AB_PRODUCTS || [];

  var BN = '০১২৩৪৫৬৭৮৯';
  function toBn(n) { return String(n).replace(/\d/g, function (d) { return BN[d]; }); }
  function toEn(s) { return String(s).replace(/[০-৯]/g, function (d) { return BN.indexOf(d); }); }
  function priceNum(t) { var m = toEn(t || '').replace(/,/g, '').match(/(\d+(\.\d+)?)/); return m ? parseFloat(m[1]) : 0; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function waUrl(text) { return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text); }
  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------------- search ---------------- */
  // Bengali keyword -> English words used in product names
  var SYN = {
    'চাল': 'rice', 'বাসমতি': 'basmati', 'ডাল': 'dal lentil', 'মসুর': 'masoor lentil', 'তেল': 'oil',
    'সরিষা': 'mustard', 'মধু': 'honey', 'সাবান': 'soap wash', 'হ্যান্ড': 'hand', 'লোশন': 'lotion',
    'শ্যাম্পু': 'shampoo', 'ফেস': 'face', 'ফেসওয়াশ': 'face wash', 'সিরাম': 'serum', 'সানস্ক্রিন': 'sunscreen spf',
    'ডায়াপার': 'diaper', 'বেবি': 'baby', 'শিশু': 'baby', 'ডিশ': 'dish', 'ডিশওয়াশ': 'dishwash', 'ফ্লোর': 'floor',
    'ক্লিনার': 'cleaner', 'প্যান': 'pan', 'ফ্রাই': 'fry', 'কেটলি': 'kettle', 'ক্যালিগ্রাফি': 'calligraphy frame',
    'মাউস': 'mouse', 'লাইট': 'light', 'ইয়ারবাড': 'earbuds', 'ইয়ারফোন': 'earbuds', 'টি-শার্ট': 't-shirt',
    'টিশার্ট': 't-shirt', 'শার্ট': 'shirt', 'অ্যালোভেরা': 'aloe vera', 'ভিটামিন': 'vitamin'
  };

  function haystack(p) { return (p.name + ' ' + p.unit + ' ' + p.cat + ' ' + p.desc).toLowerCase(); }

  function search(q) {
    q = (q || '').trim().toLowerCase();
    if (!q) return [];
    var terms = q.split(/\s+/).filter(Boolean);
    var scored = [];
    PRODUCTS.forEach(function (p) {
      var hay = haystack(p), name = p.name.toLowerCase(), score = 0, ok = true;
      terms.forEach(function (t) {
        var alts = [t].concat(SYN[t] ? SYN[t].split(' ') : []);
        var hit = alts.some(function (a) { return hay.indexOf(a) !== -1; });
        if (!hit) ok = false;
        else score += alts.some(function (a) { return name.indexOf(a) !== -1; }) ? 3 : 1;
      });
      if (ok) scored.push({ p: p, s: score });
    });
    scored.sort(function (a, b) { return b.s - a.s; });
    return scored.map(function (x) { return x.p; });
  }

  function cardImage(p) { var m = p.card.match(/<img src="([^"]+)"/); return m ? m[1] : ''; }

  function initSuggest(form) {
    var input = qs('[data-ab-search-input]', form) || qs('input[name="q"]', form);
    var box = qs('[data-ab-results]', form);
    if (!input) return;
    var active = -1;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = input.value.trim();
      if (!v) { input.focus(); return; }
      location.href = 'search.html?q=' + encodeURIComponent(v);
    });
    if (!box) return;

    function close() { box.classList.add('hidden'); box.innerHTML = ''; active = -1; }
    function render() {
      var v = input.value.trim();
      if (v.length < 2) { close(); return; }
      var res = search(v);
      var html = '<div class="ab-sr-list">';
      if (!res.length) {
        html += '<span class="ab-sr-empty">“' + esc(v) + '” এর সাথে মিলে এমন পণ্য পাওয়া যায়নি</span>';
      } else {
        res.slice(0, 6).forEach(function (p) {
          html += '<a class="ab-sr-item" href="product-' + p.slug + '.html">' +
            '<img src="' + esc(cardImage(p)) + '" alt="" loading="lazy">' +
            '<span><span class="ab-sr-name">' + esc(p.name) + '</span><br><span class="ab-sr-meta">' + esc(p.unit || p.cat) + '</span></span>' +
            '<span class="ab-sr-price">' + esc(p.price) + '</span></a>';
        });
      }
      html += '</div>';
      if (res.length) html += '<a class="ab-sr-all" href="search.html?q=' + encodeURIComponent(v) + '">সব ফলাফল দেখুন (' + toBn(res.length) + ')</a>';
      box.innerHTML = html;
      box.classList.remove('hidden');
      active = -1;
    }
    input.addEventListener('input', render);
    input.addEventListener('focus', render);
    input.addEventListener('keydown', function (e) {
      var items = qsa('.ab-sr-item', box);
      if (!items.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        active = (active + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        items.forEach(function (el, i) { el.classList.toggle('is-active', i === active); });
      } else if (e.key === 'Enter' && active > -1) {
        e.preventDefault();
        location.href = items[active].getAttribute('href');
      } else if (e.key === 'Escape') { close(); }
    });
    document.addEventListener('click', function (e) { if (!form.contains(e.target)) close(); });
  }

  function initSearchPage() {
    var grid = qs('[data-ab-search-grid]');
    if (!grid) return;
    var q = new URLSearchParams(location.search).get('q') || '';
    qsa('input[name="q"]').forEach(function (i) { i.value = q; });
    var title = qs('[data-ab-search-title]'), count = qs('[data-ab-search-count]');
    var res = q ? search(q) : PRODUCTS.slice();
    if (title) title.textContent = q ? '“' + q + '” এর খোঁজার ফলাফল' : 'সকল পণ্য';
    if (count) count.textContent = toBn(res.length) + 'টি পণ্য পাওয়া গেছে';
    document.title = (q ? q + ' — ' : '') + 'পণ্য খুঁজুন — Astha Bazar';
    if (!res.length) {
      grid.innerHTML = '<div class="ab-empty"><strong>কোনো পণ্য পাওয়া যায়নি</strong>' +
        'অন্য শব্দ দিয়ে খুঁজুন, অথবা সরাসরি কল / WhatsApp করে পণ্যের নাম বলুন — আমরা জানিয়ে দেব।' +
        '<div class="ab-card-order"><a class="ab-btn ab-btn-call" href="tel:' + PHONE + '"><span>কল করুন</span></a>' +
        '<a class="ab-btn ab-btn-wa" target="_blank" rel="noopener" href="' + esc(waUrl('আসসালামু আলাইকুম, আমি এই পণ্যটি খুঁজছি: ' + q)) + '"><span>WhatsApp</span></a></div></div>';
      return;
    }
    grid.innerHTML = res.map(function (p) { return p.card; }).join('');
    initListing(grid);
  }

  /* ---------------- listing: sort & price filter ---------------- */
  function cardData(card, i) {
    var price = qs('.text-brand', card), old = qs('del', card);
    var p = priceNum(price && price.textContent), o = priceNum(old && old.textContent);
    return { el: card, i: i, price: p, disc: o > p ? (o - p) / o : 0 };
  }

  function initListing(grid) {
    if (!grid) return;
    var cards = qsa(':scope > article, :scope > div > article', grid).map(cardData);
    if (!cards.length) return;
    var countEl = (function () {
      var h1 = qs('main h1');
      var p = h1 && h1.parentElement ? qs('p.text-muted', h1.parentElement) : null;
      return p && /পাওয়া গেছে/.test(p.textContent) ? p : null;
    })();

    function apply(sort, min, max) {
      var list = cards.slice();
      if (sort === 'price_asc') list.sort(function (a, b) { return a.price - b.price; });
      else if (sort === 'price_desc') list.sort(function (a, b) { return b.price - a.price; });
      else if (sort === 'discount') list.sort(function (a, b) { return b.disc - a.disc; });
      else list.sort(function (a, b) { return a.i - b.i; });
      var shown = 0;
      list.forEach(function (c) {
        var vis = (!min || c.price >= min) && (!max || c.price <= max);
        var node = c.el.parentElement === grid ? c.el : c.el.parentElement;
        node.style.display = vis ? '' : 'none';
        if (vis) shown++;
        grid.appendChild(node);
      });
      if (countEl) countEl.textContent = toBn(shown) + 'টি পণ্য পাওয়া গেছে';
    }

    var state = { sort: 'latest', min: 0, max: 0 };
    qsa('[data-ab-sort] select').forEach(function (sel) {
      sel.addEventListener('change', function () { state.sort = sel.value; apply(state.sort, state.min, state.max); });
      qs('[data-ab-sort]').addEventListener('submit', function (e) { e.preventDefault(); });
    });
    qsa('[data-ab-filter]').forEach(function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        state.min = parseFloat(toEn((qs('[name="min"]', f) || {}).value || '')) || 0;
        state.max = parseFloat(toEn((qs('[name="max"]', f) || {}).value || '')) || 0;
        qsa('[data-ab-filter]').forEach(function (o) {
          if (o === f) return;
          var a = qs('[name="min"]', o), b = qs('[name="max"]', o);
          if (a) a.value = state.min || ''; if (b) b.value = state.max || '';
        });
        apply(state.sort, state.min, state.max);
        var drawer = f.closest('[data-drawer]');
        if (drawer) { var c = qs('[data-close]', drawer); if (c) c.click(); }
      });
      var reset = qs('a.btn-light', f);
      if (reset) reset.addEventListener('click', function (e) {
        e.preventDefault();
        qsa('[data-ab-filter] input[type="number"]').forEach(function (i) { i.value = ''; });
        state.min = state.max = 0;
        apply(state.sort, 0, 0);
      });
    });
  }

  /* ---------------- forms -> WhatsApp ---------------- */
  var FORM_TITLE = {
    contact: 'আস্থা বাজার — যোগাযোগ বার্তা',
    dealer: 'আস্থা বাজার — ডিলার হওয়ার আবেদন',
    track: 'আস্থা বাজার — অর্ডার স্ট্যাটাস জানতে চাই'
  };

  function labelFor(el, form) {
    var l = el.id ? qs('label[for="' + el.id + '"]', form) : null;
    var t = l ? l.textContent : (el.getAttribute('aria-label') || el.placeholder || el.name);
    return t.replace(/\*/g, '').replace(/\(ঐচ্ছিক\)/g, '').trim();
  }

  function note(form, msg, isErr) {
    var n = qs('.ab-form-note', form);
    if (!n) { n = document.createElement('p'); n.className = 'ab-form-note'; n.setAttribute('role', 'status'); form.appendChild(n); }
    n.classList.toggle('is-error', !!isErr);
    n.textContent = msg;
  }

  function initWaForm(form) {
    var type = form.getAttribute('data-ab-wa-form');
    form.setAttribute('novalidate', '');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fields = qsa('input, select, textarea', form).filter(function (el) {
        return el.name && el.type !== 'hidden' && el.name !== 'website' && !el.disabled;
      });
      var missing = fields.filter(function (el) { return el.required && !String(el.value).trim(); });
      fields.forEach(function (el) { el.classList.toggle('is-invalid', missing.indexOf(el) !== -1); });
      if (missing.length) {
        note(form, 'অনুগ্রহ করে তারকা (*) চিহ্নিত ঘরগুলো পূরণ করুন: ' + missing.map(function (m) { return labelFor(m, form); }).join(', '), true);
        missing[0].focus();
        return;
      }
      var lines = [FORM_TITLE[type] || 'আস্থা বাজার', ''];
      fields.forEach(function (el) {
        var v;
        if (el.type === 'checkbox') { if (!el.checked) return; v = 'হ্যাঁ'; lines.push('✔ ' + (el.closest('label') ? el.closest('label').textContent.trim() : el.name)); return; }
        v = String(el.value).trim();
        if (v) lines.push(labelFor(el, form) + ': ' + v);
      });
      window.open(waUrl(lines.join('\n')), '_blank', 'noopener');
      note(form, 'WhatsApp খোলা হচ্ছে — মেসেজটি “Send” করলেই আমাদের কাছে পৌঁছে যাবে। WhatsApp না খুললে কল করুন: ' + PHONE, false);
    });
  }

  /* ---------------- product page sticky bar ---------------- */
  function initSticky() {
    var bar = qs('[data-ab-sticky]'), box = qs('[data-order-direct]');
    if (!bar || !box || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (entries) {
      var e = entries[0];
      bar.hidden = e.isIntersecting || e.boundingClientRect.top > 0;
      document.body.classList.toggle('has-sticky-buy', !bar.hidden);
    }).observe(box);
  }

  /* ---------------- product page: dynamic WhatsApp order ---------------- */
  function initProductOrder() {
    var box = qs('[data-ab-product]');
    if (!box) return;
    var name = box.getAttribute('data-name') || '', unit = box.getAttribute('data-unit') || '', url = 'https://asthabazar.net/product/' + (box.getAttribute('data-slug') || '');
    var qtyInput = qs('input[name="qty"]', box);
    var links = qsa('a[data-track="whatsapp_order"], [data-ab-sticky] .ab-btn-wa');

    function build() {
      var price = qs('[data-price]') ? qs('[data-price]').textContent.trim() : '';
      var qty = Math.max(1, parseInt(toEn(qtyInput ? qtyInput.value : '1'), 10) || 1);
      var opt = qs('input[name="variant_id"]:checked', box);
      var optName = opt && opt.nextElementSibling ? opt.nextElementSibling.textContent.trim() : '';
      var lines = ['আসসালামু আলাইকুম, আমি এই পণ্যটি অর্ডার করতে চাই:', name + (unit ? ' (' + unit + ')' : '')];
      if (qs('input[name="variant_id"]', box)) lines.push('অপশন: ' + (optName || 'পরে জানাব'));
      lines.push('পরিমাণ: ' + qty);
      var each = priceNum(price);
      lines.push(qty > 1 && each ? 'দাম: ' + price + ' × ' + qty + ' = ৳ ' + (each * qty).toLocaleString('en-US') : 'দাম: ' + price);
      lines.push(url);
      var href = waUrl(lines.join('\n'));
      links.forEach(function (a) { a.setAttribute('href', href); });
    }
    box.addEventListener('change', build);
    box.addEventListener('input', build);
    box.addEventListener('click', function () { setTimeout(build, 0); });
    build();
  }

  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    qsa('form[data-ab-search], form[action="search.html"]').forEach(initSuggest);
    initSearchPage();
    if (!qs('[data-ab-search-grid]')) initListing(qs('[data-load-more-items]'));
    qsa('form[data-ab-wa-form]').forEach(initWaForm);
    initSticky();
    initProductOrder();
  });
})();
