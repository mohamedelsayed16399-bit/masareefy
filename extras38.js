/* مصاريفي — وحدات إضافية 38: علامة السالب/الموجب قبل الرقم، شيل تكرار الملاحظة
   في صف العملية، تسمية نسب البنود في الميزانية، وكارت «هتخلص إمتى؟» الجديد */
'use strict';

/* ============ 0) CSS ============ */
(function () {
  if (document.getElementById('x38css')) return;
  const st = document.createElement('style');
  st.id = 'x38css';
  st.textContent = [
    '@media (max-width:344px){',
    '  .section-head:has(> span[data-act="x55-months"]):not(:has(> .row)){flex-wrap:wrap;row-gap:0;align-items:center}',
    '  .section-head:has(> span[data-act="x55-months"]):not(:has(> .row)) > h2{flex:1 1 100%;margin-bottom:0}',
    '  .section-head:has(> span[data-act="x55-months"]):not(:has(> .row)) > span[data-act="x55-months"]{order:2}',
    '  .section-head:has(> span[data-act="x55-months"]):not(:has(> .row)) > .x52-acts{order:3}',
    '}',
    '@media (max-width:400px){',
    '  .section-head:has(> .row > [data-act="prev-month"]){flex-wrap:wrap;row-gap:4px;align-items:center}',
    '  .section-head:has(> .row > [data-act="prev-month"]) > h2{flex:1 1 auto;margin:0}',
    '  .section-head:has(> .row > [data-act="prev-month"]) > .x52-acts{order:2;margin-inline-start:auto}',
    '  .section-head:has(> .row > [data-act="prev-month"]) > .row{order:3;flex:1 1 100%;justify-content:flex-end}',
    '}'
  ].join('');
  document.head.appendChild(st);
})();

/* ============ 1) صف العملية: شيل تكرار اسم البند في الوصف ============ */
function x38TxRows() {
  const host = document.getElementById('view');
  if (!host) return;
  const rows = host.querySelectorAll('.tx-list .tx');
  for (const row of rows) {
    if (row.dataset.x38) continue;
    const t1 = row.querySelector('.t1');
    const t2 = row.querySelector('.t2');
    if (!t1 || !t2) continue;
    const head = (t1.textContent || '').trim();
    const sub = (t2.textContent || '').trim();
    if (!head || !sub) continue;
    row.dataset.x38 = '1';
    const prefix = head + ' · ';
    if (sub.indexOf(prefix) === 0) {
      t2.textContent = sub.slice(prefix.length);
    } else if (sub === head) {
      t2.textContent = '';
      t2.style.display = 'none';
    }
  }
}

/* ============ 2) الميزانية: نسب البنود متسمّية ============ */
function x38BudgetPcts() {
  if (typeof view === 'undefined' || view !== 'budget') return;
  const host = document.getElementById('view');
  if (!host) return;
  const rows = host.querySelectorAll('.cat-row');
  for (const row of rows) {
    if (row.dataset.x38) continue;
    const l2 = row.querySelector('.l2');
    if (!l2 || l2.children.length < 2) continue;
    const pctSpan = [...l2.children].find(s => /٪/.test(s.textContent || ''));
    if (!pctSpan) continue;
    const m = (pctSpan.textContent || '').trim().match(/^(\d+)\s*٪/);
    if (!m) continue;
    row.dataset.x38 = '1';
    const cmp = pctSpan.querySelector('.tiny');
    if (cmp) {
      let ct = (cmp.textContent || '').replace(/^\s*·\s*/, '').trim();
      if (/^أول شهر$/.test(ct)) ct = 'أول شهر فيه صرف';
      else if (!/عن /.test(ct)) ct = ct + ' عن الشهر اللي فات';
      cmp.textContent = ct;
      cmp.classList.add('x38-cmp');
      l2.insertAdjacentElement('afterend', cmp);
    }
    pctSpan.textContent = m[1] + '٪ من الحد';
  }
}

/* ============ 3) ميزة جديدة: «هتخلص إمتى؟» ============ */
function x38Forecast() {
  if (typeof view === 'undefined' || view !== 'budget') return;
  const host = document.getElementById('view');
  if (!host) return;
  if (document.getElementById('x38-forecast')) return;
  const sections = [...host.querySelectorAll('.section')];
  const sec = sections.find(s => {
    const h = s.querySelector('.section-head h2');
    return h && /حدود البنود/.test(h.textContent || '');
  });
  if (!sec) return;
  const byCat = spendByCat(month);
  const elapsed = Math.max(daysElapsed(month), 1);
  const dim = daysInMonth(month);
  const rows = [];
  for (const c of EXPENSE_CATS) {
    const base = Number(state.budgets[c.id]) || 0;
    if (!base) continue;
    const limit = limitFor(c.id, month);
    const spent = byCat[c.id] || 0;
    if (!limit || !spent) continue;
    const rate = spent / elapsed;
    const projected = rate * dim;
    const over = projected - limit;
    let day = 0;
    if (rate > 0) day = Math.ceil(limit / rate);
    rows.push({ c: c, limit: limit, spent: spent, projected: projected, over: over, day: day });
  }
  let inner;
  if (!rows.length) {
    inner = '<div class="tiny muted" style="line-height:1.6">' +
      (Object.keys(byCat).length ? 'مفيش بند عليه صرف وله حد لحد دلوقتي، فمفيش توقع يتقال.' : 'لسه مفيش صرف الشهر ده — أول ما تصرف هحسبلك كل بند هيوصل لإيه.') +
      '</div>';
  } else {
    rows.sort((a, b) => (b.projected / b.limit) - (a.projected / a.limit));
    inner = rows.slice(0, 3).map(r => {
      const bad = r.over > 0;
      const sub = bad
        ? (r.day <= dim ? 'الحد هيخلص يوم ' + r.day : 'هتعدّي الحد') + ' · متوقع ' + money(Math.round(r.projected)) + ' من ' + money(r.limit)
        : 'في السليم · متوقع ' + money(Math.round(r.projected)) + ' من ' + money(r.limit);
      return '<div class="x38-prow"><div class="x38-l"><div class="x38-n">' + esc(r.c.name) + '</div>' +
        '<div class="x38-s">' + esc(sub) + '</div></div>' +
        '<div class="x38-v" style="color:' + (bad ? 'var(--danger)' : 'var(--ok)') + '">' + (bad ? '▲ ' + money(Math.round(r.over)) : '▼ ' + money(Math.round(r.limit - r.projected))) + '</div></div>';
    }).join('');
  }
  const n = Math.min(elapsed, dim);
  const dayWord = n === 1 ? 'يوم واحد' : (n === 2 ? 'يومين' : (n <= 10 ? n + ' أيام' : n + ' يوم'));
  const card = '<div class="section" id="x38-forecast"><div class="section-head"><h2>هتخلص إمتى؟</h2>' +
    '<span class="tiny muted">بناءً على ' + dayWord + '</span></div>' +
    '<div class="card pad">' + inner + '</div></div>';
  sec.insertAdjacentHTML('afterend', card);
}

/* ============ 4) تصحيح «7 يوم» → «7 أيام» في عناوين الأقسام ============ */
function x38Plural() {
  const host = document.getElementById('view');
  if (!host) return;
  const nodes = host.querySelectorAll('.footer-note, .section-head .tiny, .section-head .small, .tiny');
  for (const el of nodes) {
    let t = el.textContent || '';
    if (el.dataset.x38p) continue;
    let fixed = t;
    /* «(7 يوم)» → «(7 أيام)» */
    fixed = fixed.replace(/\((\d+) يوم\)/g, function (_, n) {
      const v = Number(n);
      const w = v === 1 ? 'يوم واحد' : (v === 2 ? 'يومين' : (v <= 10 ? v + ' أيام' : v + ' يوم'));
      return '(' + w.replace(/ /g, '\u00A0') + ')';
    });
    /* «▲▼ مقارنة...» → «مقارنة...» */
    fixed = fixed.replace(/^[\u25B2\u25BC\u25B4\u25BE\s]+(?=مقارنة)/, '');
    /* «1 بند بحد» → «بند واحد بحد» */
    fixed = fixed.replace(/^(\d+)\s+بند\s+بحد$/, function (_, n) {
      const v = Number(n);
      const w = v === 0 ? 'مفيش بنود بحد' : (v === 1 ? 'بند واحد بحد' : (v === 2 ? 'بندين بحد' : (v <= 10 ? v + ' بنود بحد' : v + ' بند بحد')));
      return w;
    });
    if (fixed !== t) { el.dataset.x38p = '1'; el.textContent = fixed; }
  }
}

/* ============ 5) زرار واحد للفعل الواحد: شيل تكرار أزرار الهيدر مع الحالة الفاضية ============ */
function x38Dedupe() {
  const host = document.getElementById('view');
  if (!host) return;
  const secs = host.querySelectorAll('.section');
  for (const sec of secs) {
    if (sec.dataset.x38d) continue;
    const empties = [...sec.querySelectorAll('.empty')];
    if (!empties.length) continue;
    sec.dataset.x38d = '1';
    const emptyActs = new Set();
    for (const e of empties) {
      for (const b of e.querySelectorAll('[data-act]')) emptyActs.add(b.getAttribute('data-act'));
    }
    for (const b of sec.querySelectorAll('.section-head [data-act]')) {
      if (emptyActs.has(b.getAttribute('data-act'))) b.remove();
    }
  }
  /* «توزيع تلقائي» موجود أعلى صفحة الميزانية، فمش لازم يتكرر جوّه الحالة الفاضية */
  const dupSmart = host.querySelector('.empty [data-act="smart-budget"]');
  if (dupSmart && host.querySelector('.row [data-act="smart-budget"]')) dupSmart.remove();
}

/* ============ 6) ربط ============ */
function x38Watch() {
  const host = document.getElementById('view');
  if (!host || host.dataset.x38w) return;
  host.dataset.x38w = '1';
  const mo = new MutationObserver(function () {
    try { x38Sweep(); } catch (e) { }
  });
  mo.observe(host, { childList: true, subtree: true });
}
function x38Sweep() {
  try { x38TxRows(); } catch (e) { }
  try { x38BudgetPcts(); } catch (e) { }
  try { x38Forecast(); } catch (e) { }
  try { x38Plural(); } catch (e) { }
  try { x38Dedupe(); } catch (e) { }
  try { x38Header(); } catch (e) { }
  try { x38Watch(); } catch (e) { }
}

const _renderCore38 = render;
render = function () {
  _renderCore38();
  x38Sweep();
};
x38Sweep();

/* ============ 7) هيدر الصفحة على 320: سطرين متوازنين ============ */
/* على 320 العنوان والتاريخ والأيقونات كانوا بيتقسموا غلط: العنوان والتاريخ فوق،
   والأيقونتين لوحدهم في سطر تاني على ناحية واحدة. دلوقتي: العنوان في سطر،
   والتاريخ + الأيقونات في سطر تحته متوزعين على الطرفين. */
function x38Header() {
  if (document.getElementById('x38hdr')) return;
  const st = document.createElement('style');
  st.id = 'x38hdr';
  st.textContent = [
    '@media (max-width:344px){',
    '  .section-head:has(> span[data-act="x55-months"]){flex-wrap:wrap;row-gap:0;align-items:center}',
    '  .section-head:has(> span[data-act="x55-months"]) > h2{flex:1 1 100%;margin-bottom:0}',
    '  .section-head:has(> span[data-act="x55-months"]) > span[data-act="x55-months"]{order:2}',
    '  .section-head:has(> span[data-act="x55-months"]) > .x52-acts{order:3}',
    '  .section-head:has(> .row > [data-act="prev-month"]){flex-wrap:wrap;row-gap:4px;align-items:center}',
    '  .section-head:has(> .row > [data-act="prev-month"]) > h2{flex:1 1 auto;margin:0}',
    '  .section-head:has(> .row > [data-act="prev-month"]) > .x52-acts{order:2;margin-inline-start:auto}',
    '  .section-head:has(> .row > [data-act="prev-month"]) > .row{order:3;flex:1 1 100%;justify-content:flex-end}',
    '}'
  ].join('');
  document.head.appendChild(st);
}
