/* ==========================================================================
   AK Automobile — Zusatzfunktionen der neuen Startseite
   Schnellsuche, Budget-Rechner, Ankauf-Formular, Karte (DSGVO), Öffnungsstatus
   ========================================================================== */

function akLang() {
  return document.documentElement.getAttribute('lang') || 'de';
}

function initExtras() {
  initQuickSearch();
  initBudgetCalculator();
  initSellForm();
  initMapConsent();
  initOpenStatus();
  initLangRefresh();
}

/* ---------- Schnellsuche im Hero ---------- */
function initQuickSearch() {
  const form = document.getElementById('quickSearch');
  if (!form || typeof vehicleData === 'undefined') return;

  const brandSel = document.getElementById('qsBrand');
  const fuelSel = document.getElementById('qsFuel');
  const catSel = document.getElementById('qsCategory');
  const priceSel = document.getElementById('qsPrice');

  const brands = [...new Set(vehicleData.map(v => v.brand))].sort();
  const fuels = [...new Set(vehicleData.map(v => v.fuel || v.specs.fuel).filter(Boolean))].sort();
  brands.forEach(b => brandSel.add(new Option(b, b)));
  fuels.forEach(f => fuelSel.add(new Option(f, f)));

  const readState = () => ({
    category: catSel.value || 'all',
    brand: brandSel.value,
    fuel: fuelSel.value,
    maxPrice: parseInt(priceSel.value, 10) || 0
  });

  window.updateQuickSearchCount = function () {
    const n = countVehicles(Object.assign({}, vehicleFilterState, readState()));
    const label = document.getElementById('qsCount');
    if (label) {
      label.textContent = akLang() === 'de'
        ? `${n} ${n === 1 ? 'Fahrzeug' : 'Fahrzeuge'} anzeigen`
        : `Show ${n} ${n === 1 ? 'vehicle' : 'vehicles'}`;
    }
  };
  [brandSel, fuelSel, catSel, priceSel].forEach(el => el.addEventListener('change', updateQuickSearchCount));
  updateQuickSearchCount();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    setVehicleFilter(readState());
    scrollToId('vehicles');
  });
}

function scrollToId(id) {
  const target = document.getElementById(id);
  if (!target) return;
  const top = target.getBoundingClientRect().top + window.scrollY - 80;
  window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
}

/* ---------- Budget-Rechner (Finanzierung) ---------- */
function initBudgetCalculator() {
  const rate = document.getElementById('budgetRate');
  const down = document.getElementById('budgetDown');
  if (!rate || !down) return;

  const rateOut = document.getElementById('budgetRateOut');
  const downOut = document.getElementById('budgetDownOut');
  const result = document.getElementById('budgetResult');
  const matches = document.getElementById('budgetMatches');
  const termBtns = document.querySelectorAll('.budget-term-btns button');
  let months = 60;
  let budget = 0;

  const fmt = (n) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);

  function calc() {
    const r = 0.0499 / 12;
    const loan = rate.value * (1 - Math.pow(1 + r, -months)) / r;
    budget = Math.round((loan + Number(down.value)) / 100) * 100;
    rateOut.textContent = fmt(rate.value);
    downOut.textContent = fmt(down.value);
    result.textContent = (akLang() === 'de' ? 'ca. ' : 'approx. ') + fmt(budget);
    const n = typeof vehicleData !== 'undefined' ? vehicleData.filter(v => v.price <= budget).length : 0;
    matches.textContent = akLang() === 'de'
      ? `${n} ${n === 1 ? 'passendes Fahrzeug' : 'passende Fahrzeuge'} im Bestand`
      : `${n} matching ${n === 1 ? 'vehicle' : 'vehicles'} in stock`;
    [rate, down].forEach(el => {
      const pct = (el.value - el.min) / (el.max - el.min) * 100;
      el.style.setProperty('--fill', pct + '%');
    });
  }

  rate.addEventListener('input', calc);
  down.addEventListener('input', calc);
  termBtns.forEach(btn => btn.addEventListener('click', () => {
    termBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    months = parseInt(btn.dataset.months, 10);
    calc();
  }));

  document.getElementById('budgetShow')?.addEventListener('click', () => {
    setVehicleFilter({ maxPrice: budget, category: 'all', sort: 'price-desc' });
    const sort = document.getElementById('vehicleSort');
    if (sort) sort.value = 'price-desc';
    scrollToId('vehicles');
  });

  window.refreshBudget = calc;
  calc();
}

/* ---------- Ankauf-Formular ---------- */
function initSellForm() {
  const form = document.getElementById('sellForm');
  if (!form) return;
  const status = document.getElementById('sellStatus');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const de = akLang() === 'de';
    const data = Object.fromEntries(new FormData(form));
    if (data._gotcha) return;

    const missing = ['car', 'name', 'contact'].find(k => !String(data[k] || '').trim());
    if (missing) {
      const field = form.querySelector(`[name="${missing}"]`);
      field.classList.add('is-invalid');
      field.focus();
      setTimeout(() => field.classList.remove('is-invalid'), 2500);
      status.textContent = de ? 'Bitte füllen Sie die markierten Felder aus.' : 'Please fill in the highlighted fields.';
      status.className = 'form-status is-error';
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    status.textContent = de ? 'Wird gesendet …' : 'Sending …';
    status.className = 'form-status';

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contact);
    const message = `Ankauf-Anfrage: ${data.car} | EZ: ${data.year || '-'} | km: ${data.mileage || '-'}`;
    let ok = false;

    try {
      if (typeof window.supabase !== 'undefined' && typeof SUPABASE_URL !== 'undefined') {
        const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        const { error } = await sb.from('inquiries').insert({
          name: data.name,
          email: isEmail ? data.contact : '',
          phone: isEmail ? null : data.contact,
          subject: 'sell',
          vehicle_id: null,
          message
        });
        ok = !error;
      }
      if (!ok) {
        const fd = new FormData();
        fd.append('name', data.name);
        fd.append(isEmail ? 'email' : 'phone', data.contact);
        fd.append('subject', 'sell');
        fd.append('message', message);
        const contactForm = document.getElementById('contactForm');
        const res = await fetch(contactForm ? contactForm.action : '', {
          method: 'POST', body: fd, headers: { 'Accept': 'application/json' }
        });
        ok = res.ok;
      }
    } catch {
      ok = false;
    }

    btn.disabled = false;
    if (ok) {
      form.reset();
      status.textContent = de
        ? 'Danke! Wir melden uns schnellstmöglich mit einem Angebot.'
        : 'Thank you! We will get back to you with an offer shortly.';
      status.className = 'form-status is-success';
    } else {
      status.textContent = de
        ? 'Das hat leider nicht geklappt. Bitte rufen Sie uns an: 05153 123456'
        : 'Something went wrong. Please call us: +49 5153 123456';
      status.className = 'form-status is-error';
    }
  });
}

/* ---------- Google-Karte erst nach Zustimmung laden ---------- */
function initMapConsent() {
  const wrap = document.getElementById('contactMap');
  const btn = document.getElementById('mapLoad');
  if (!wrap) return;

  function loadMap() {
    const iframe = document.createElement('iframe');
    iframe.src = wrap.dataset.src;
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    iframe.title = 'AK Automobile Standort — 31020 Salzhemmendorf';
    iframe.setAttribute('allowfullscreen', '');
    wrap.innerHTML = '';
    wrap.appendChild(iframe);
    wrap.classList.add('is-loaded');
  }

  if (localStorage.getItem('ak-map-consent') === 'yes' || localStorage.getItem('ak-cookie-consent') === 'all') {
    loadMap();
    return;
  }
  btn?.addEventListener('click', () => {
    localStorage.setItem('ak-map-consent', 'yes');
    loadMap();
  });
}

/* ---------- „Jetzt geöffnet“-Anzeige ---------- */
function initOpenStatus() {
  const el = document.getElementById('openStatus');
  if (!el) return;
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Berlin' }));
  const day = now.getDay();
  const t = now.getHours() + now.getMinutes() / 60;
  const open = (day >= 1 && day <= 5 && t >= 9 && t < 18) || (day === 6 && t >= 10 && t < 14);
  el.dataset.open = open ? 'yes' : 'no';
  const render = () => {
    const de = akLang() === 'de';
    el.innerHTML = `<span class="open-dot"></span>${open ? (de ? 'Jetzt geöffnet' : 'Open now') : (de ? 'Gerade geschlossen' : 'Currently closed')}`;
  };
  render();
  el._render = render;
}

/* ---------- Texte aus JS bei Sprachwechsel aktualisieren ---------- */
function initLangRefresh() {
  new MutationObserver(() => {
    const de = akLang() === 'de';
    document.querySelectorAll('.vehicle-card').forEach(card => {
      const rateEl = card.querySelector('.vehicle-card-rate');
      if (!rateEl) return;
      const rate = Math.round(monthlyRateFor(Number(card.dataset.price)));
      rateEl.textContent = `${de ? 'oder ab' : 'or from'} ${formatPrice(rate)} ${de ? '/ Monat*' : '/ month*'}`;
    });
    if (typeof updateQuickSearchCount === 'function') updateQuickSearchCount();
    if (typeof refreshBudget === 'function') refreshBudget();
    const os = document.getElementById('openStatus');
    if (os && os._render) os._render();
    applyVehicleFilters();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
}
