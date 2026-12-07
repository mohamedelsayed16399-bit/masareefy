/* مصاريفي — وحدات إضافية 13: نظرة سنوية */
'use strict';

let yrYear = Number(monthKey().slice(0, 4));

function yearStats(year) {
  const y = Number(year);
  const months = [];
  let inc = 0, exp = 0;
  for (let m = 1; m <= 12; m++) {
    const key = y + '-' + String(m).padStart(2, '0');
    let mi = 0, me = 0;
    state.tx.forEach(t => {
      if (monthOf(t.date) !== key) return;
      if (t.type === 'income') mi += Number(t.amount) || 0; else me += Number(t.amount) || 0;
    });
    mi = round2(mi); me = round2(me);
    inc += mi; exp += me;
    months.push({ key, m, inc: mi, exp: me, net: round2(mi - me) });
  }
  inc = round2(inc); exp = round2(exp);
  const spent = months.filter(x => x.exp > 0);
  const best = spent.length ? spent.reduce((a, b) => (b.exp < a.exp ? b : a)) : null;
  const worst = spent.length ? spent.reduce((a, b) => (b.exp > a.exp ? b : a)) : null;
  const byCat = {};
  state.tx.forEach(t => {
    if (t.type === 'income') return;
    if (monthOf(t.date).slice(0, 4) !== String(y)) return;
    const c = t.cat || 'other';
    byCat[c] = round2((byCat[c] || 0) + (Number(t.amount) || 0));
  });
  const cats = Object.entries(byCat)
    .map(([id, total]) => ({ id, name: (CAT[id] || CAT.other).name, total, share: exp > 0 ? (total / exp) * 100 : 0 }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);
  return {
    year: y,
    months,
    inc,
    exp,
    saved: round2(inc - exp),
    avgExp: round2(exp / 12),
    activeMonths: spent.length,
    best,
    worst,
    cats,
    count: state.tx.filter(t => monthOf(t.date).slice(0, 4) === String(y)).length
  };
}

function yearBarsHTML(st) {
  const max = Math.max(...st.months.map(m => m.exp), 1);
  return `<div class="row" style="align-items:flex-end;gap:4px;height:112px;margin:6px 0 4px">
    ${st.months.map(m => {
      const h = m.exp > 0 ? Math.max(4, Math.round((m.exp / max) * 88)) : 2;
      const now = m.key === monthKey();
      return `<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px">
        <div style="width:100%;height:${h}px;border-radius:6px 6px 3px 3px;background:${now ? 'var(--brand)' : 'var(--line)'}"></div>
        <span class="tiny ${now ? '' : 'muted'}" style="font-size:9px">${MONTHS_AR[m.m - 1].slice(0, 3)}</span>
      </div>`;
    }).join('')}
  </div>`;
}

function yearSheet(year) {
  yrYear = Number(year) || yrYear;
  const st = yearStats(yrYear);
  const curYear = Number(monthKey().slice(0, 4));
  const empty = st.count === 0;
  openSheet(`${sheetHeader('نظرة سنوية', 'السنة كلها في شاشة واحدة')}
    <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:12px">
      <button class="icon-btn" data-act="yr-prev" aria-label="السنة السابقة" style="background:var(--card);color:var(--ink);border-color:var(--line)"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
      <b style="font-size:17px">${st.year}</b>
      <button class="icon-btn" data-act="yr-next" aria-label="السنة التالية" ${yrYear >= curYear ? 'disabled' : ''} style="background:var(--card);color:var(--ink);border-color:var(--line)"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
    </div>
    ${empty ? `<div class="card pad" style="margin-bottom:12px"><div class="empty" style="padding:10px 4px">
        <div class="art">${ic('chart', 'xl')}</div><h3>مفيش بيانات في ${st.year}</h3>
        <p>سجّل عمليات في السنة دي وشوف المقارنة كلها هنا.</p>
      </div></div>` : `
    <div class="card pad" style="margin-bottom:12px">
      ${yearBarsHTML(st)}
      <div class="tiny muted" style="text-align:center">مصروف كل شهر — ${pl(st.activeMonths, 'شهر', 'شهرين', 'شهور', 'شهر')} فيهم صرف</div>
    </div>
    <div class="stat-grid" style="margin-bottom:12px">
      <div class="stat"><div class="k">دخل السنة</div><div class="v tone-good">${num(st.inc)}</div><div class="d">${st.year}</div></div>
      <div class="stat"><div class="k">مصروف السنة</div><div class="v tone-bad">${num(st.exp)}</div><div class="d">${pl(st.count, 'عملية', 'عمليتين', 'عمليات', 'عملية')}</div></div>
      <div class="stat"><div class="k">${st.saved >= 0 ? 'ادخار السنة' : 'عجز السنة'}</div><div class="v ${st.saved >= 0 ? 'tone-good' : 'tone-bad'}">${num(Math.abs(st.saved))}</div><div class="d">${st.inc > 0 ? (st.saved >= 0 ? pct((st.saved / st.inc) * 100) + ' من الدخل' : 'المصروف أكبر من الدخل') : 'حدّد دخلك'}</div></div>
      <div class="stat"><div class="k">متوسط الشهر</div><div class="v">${num(st.avgExp)}</div><div class="d">مصروف</div></div>
    </div>
    <div class="card pad" style="margin-bottom:12px">
      <div class="row" style="justify-content:space-between;padding:6px 0"><span class="small muted">أقل شهر صرفًا</span><b class="small">${st.best ? monthLabel(st.best.key) + ' · ' + money(st.best.exp) : '—'}</b></div>
      <div class="row" style="justify-content:space-between;padding:6px 0;border-top:1px solid var(--line)"><span class="small muted">أكتر شهر صرفًا</span><b class="small">${st.worst ? monthLabel(st.worst.key) + ' · ' + money(st.worst.exp) : '—'}</b></div>
    </div>
    ${st.cats.length ? `<div class="card pad" style="margin-bottom:12px">
      <div class="small" style="font-weight:700;margin-bottom:6px">أكبر 5 بنود في ${st.year}</div>
      ${st.cats.map(c => `<div class="row" style="gap:10px;padding:8px 0;border-bottom:1px solid var(--line)">
        <span class="avatar" style="background:${(CAT[c.id] || CAT.other).color}1A">${ic((CAT[c.id] || CAT.other).icon)}</span>
        <div class="grow" style="min-width:0"><div class="small" style="font-weight:700">${esc(c.name)}</div>
          <div class="tiny muted">${pct(c.share)} من مصروف السنة</div></div>
        <b class="small">${money(c.total)}</b>
      </div>`).join('')}
    </div>` : ''}`}
    <div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">إغلاق</button></div>`);
}

function decorate27() {
  if (view !== 'reports') return;
  const root = document.getElementById('view');
  if (!root || root.querySelector('[data-act="yr-open"]')) return;
  const grid = root.querySelector('.stat-grid');
  const btn = `<div style="margin-bottom:12px"><button class="btn soft" style="width:100%" data-act="yr-open">${ic('chart')} نظرة سنوية</button></div>`;
  if (grid) grid.insertAdjacentHTML('beforebegin', btn);
  else {
    const head = root.querySelector('.section-head');
    if (head) head.insertAdjacentHTML('afterend', btn);
  }
}

const _render27 = render;
render = function () {
  _render27();
  try { decorate27(); } catch (e) { console.error('extras27 render', e); }
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const a = el.dataset.act;
  if (a === 'yr-open') yearSheet(month.slice(0, 4));
  else if (a === 'yr-prev') yearSheet(yrYear - 1);
  else if (a === 'yr-next') yearSheet(Math.min(yrYear + 1, Number(monthKey().slice(0, 4))));
});

window.YEAR_TEST = { stats: yearStats, sheet: yearSheet, year: () => yrYear };
