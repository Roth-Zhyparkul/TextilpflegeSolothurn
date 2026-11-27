// Schliessungen (Feiertage / Betriebsferien) – zentrale Liste, Datum inklusive.
// Neue Daten hier eintragen; abgelaufene Einträge und die zugehörigen
// [data-closure-to]-Blöcke im HTML können einfach gelöscht werden.
const CLOSURES = [
  { from:'2026-12-24', to:'2026-12-26', label:'Feiertage' },
  { from:'2026-12-31', to:'2027-01-03', label:'Feiertage' }
];

const pad = n => String(n).padStart(2, '0');
const heute = new Date();
const todayISO = `${heute.getFullYear()}-${pad(heute.getMonth() + 1)}-${pad(heute.getDate())}`;
const activeClosure = CLOSURES.find(c => todayISO >= c.from && todayISO <= c.to);

// Abgelaufene Hinweise entfernen. Läuft bewusst sofort (das Script ist "defer",
// das HTML also bereits geparst) – so erscheint der Hinweis nie kurz aufblitzend.
document.querySelectorAll('[data-closure-to]').forEach(el => {
  if (todayISO > el.getAttribute('data-closure-to')) el.remove();
});

document.addEventListener('DOMContentLoaded', () => {

  // Mobile navigation
  const navToggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.main-nav');
  if (navToggle && nav) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      nav.classList.toggle('is-open');
      if (!expanded) {
        setTimeout(() => { nav.querySelector('a')?.focus(); }, 40);
      }
    });
    nav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        if (window.innerWidth <= 860) {
          nav.classList.remove('is-open');
          navToggle.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }

  // Back to top
  const backToTop = document.querySelector('[data-back-to-top]');
  const toggleBackToTop = () => {
    if (!backToTop) return;
    backToTop.style.display = window.scrollY > 600 ? 'flex' : 'none';
  };
  window.addEventListener('scroll', toggleBackToTop);
  backToTop?.addEventListener('click', () =>
    window.scrollTo({ top:0, behavior:'smooth' })
  );
  toggleBackToTop();

  // Dynamic year
  const yearSpan = document.getElementById('year');
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();

  // Opening hours status
  (function openingHours() {
    const table = document.querySelector('.hours');
    if (!table) return;
    const statusEl = document.querySelector('[data-open-status]');
    const now = new Date();
    const day = now.getDay();
    const minutes = now.getHours() * 60 + now.getMinutes();

    const schedule = {
      1:[[8*60,18*60]],      // Mon 08:00-18:00
      2:[[8*60,18*60]],      // Tue 08:00-18:00
      3:[[8*60,18*60]],      // Wed 08:00-18:00
      4:[[8*60,14*60]],      // Thu 08:00-14:00
      5:[[8*60,18*60]],      // Fri 08:00-18:00
      6:[[8*60+30,14*60]],   // Sat 08:30-14:00
      0:[]
    };

    let open = false;
    if (!activeClosure) {
      (schedule[day]||[]).forEach(r => {
        if (minutes >= r[0] && minutes <= r[1]) open = true;
      });
    }

    table.querySelectorAll('tr[data-day]').forEach(tr => {
      if (Number(tr.getAttribute('data-day')) === day) {
        tr.classList.add('is-today');
        if (open) tr.classList.add('is-open');
      }
    });

    if (statusEl) {
      statusEl.classList.add(open ? 'status--open' : 'status--closed');
      statusEl.querySelector('.status__text').textContent = activeClosure
        ? `${activeClosure.label} – geschlossen`
        : (open ? 'Jetzt geöffnet' : 'Geschlossen');
    }
  })();

  // Lazy load fallback
  if (!('loading' in HTMLImageElement.prototype)) {
    document.querySelectorAll('img[loading="lazy"]').forEach(img => {
      const src = img.getAttribute('data-src') || img.src;
      const temp = new Image();
      temp.src = src;
      temp.onload = () => { img.src = src; };
    });
  }
});