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
    'body:has(#sheet:not([hidden])) .toast,body:has(#sheet:not([hidden])) #toast{bottom:auto;top:calc(14px + var(--safe-b));z-index:70}',
    '.x39-save[disabled]{opacity:.45}',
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
/* مصاريفي — وحدات إضافية 39: تصحيح جمع «أول N يوم» و«N بند بميزانية»،
   تحويل أسهم ▲▼ المعلّقة لكلام مفهوم، وشيت «قسّم الفاتورة» الجديد */
'use strict';

/* ============ 0) CSS ============ */
(function () {
  if (document.getElementById('x39css')) return;
  const st = document.createElement('style');
  st.id = 'x39css';
  st.textContent = [
    '.x39-card{margin:10px 0 0}',
    '.x39-card .t1{display:block;font-size:14px;font-weight:800}',
    '.x39-card .t2{display:block;font-size:12px;color:var(--muted);margin-top:3px;line-height:1.45}',
    '.x39-ppl{display:flex;align-items:center;gap:10px}',
    '.x39-ppl b{font-size:19px;font-weight:800;min-width:34px;text-align:center;font-variant-numeric:tabular-nums}',
    '.x39-ppl .icon-btn{width:44px;height:44px;min-width:44px;min-height:44px}',
    '.x39-chips{display:flex;flex-wrap:wrap;gap:8px}',
    '.x39-chip{min-height:44px;padding:0 10px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-weight:700;font-size:12.5px}',
    '.x39-chip.on{background:var(--brand);color:#fff;border-color:var(--brand)}',
    '.x39-out{margin-top:12px}',
    '.x39-kv{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid var(--line)}',
    '.x39-kv:last-child{border-bottom:0}',
    '.x39-kv .k{font-size:12.5px;color:var(--muted);font-weight:600}',
    '.x39-kv .v{font-weight:800;font-size:13.5px;font-variant-numeric:tabular-nums;white-space:nowrap}',
    '.x39-big{font-size:26px;font-weight:800;font-variant-numeric:tabular-nums;white-space:nowrap}'
  ].join('');
  document.head.appendChild(st);
})();

/* ============ 1) تصحيح النصوص ============ */
function x39PluralWord(v, one, two, few, many) {
  if (v === 0) return 'مفيش ' + few;
  if (v === 1) return one;
  if (v === 2) return two;
  if (v <= 10) return v + ' ' + few;
  return v + ' ' + many;
}

function x39FixText(root) {
  if (!root) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  let n;
  while ((n = w.nextNode())) {
    const t = n.nodeValue;
    if (!t || !/[\u0621-\u064A]/.test(t)) continue;
    let u = t;

    /* «أول 7 يوم» → «أول 7 أيام» (3–10 أيام، 11+ يوم) */
    u = u.replace(/أول\s+(\d+)\s+يوم(?!ين)/g, function (m, d) {
      const v = parseInt(d, 10);
      if (v === 1) return 'أول يوم';
      if (v === 2) return 'أول يومين';
      if (v <= 10) return 'أول ' + v + ' أيام';
      return 'أول ' + v + ' يوم';
    });

    /* «10 بند بميزانية» → «10 بنود بميزانية» */
    u = u.replace(/(\d+)\s+بند\s+بميزانية/g, function (m, d) {
      return x39PluralWord(parseInt(d, 10), 'بند واحد بميزانية', 'بندين بميزانية', 'بنود بميزانية', 'بند بميزانية');
    });

    /* أسهم ▲▼ في أول السطر → كلام مفهوم */
    const mm = u.match(/^\s*([▲▼])\s*(.+)$/);
    if (mm) {
      const rest = mm[2];
      if (/^[\d٠-٩]/.test(rest)) {
        u = (mm[1] === '▲' ? 'أكثر بـ ' : 'أقل بـ ') + rest;
      } else {
        u = rest;
      }
    }

    if (u !== t) n.nodeValue = u;
  }
}

/* ============ 2) شيت «قسّم الفاتورة» ============ */
const x39 = { total: '', ppl: 2, tip: 0 };

function x39Share() {
  const total = parseFloat(String(x39.total).replace(/,/g, '')) || 0;
  const ppl = Math.max(1, x39.ppl | 0);
  const withTip = total * (1 + x39.tip / 100);
  return { total: total, ppl: ppl, withTip: withTip, share: withTip / ppl };
}

function x39Inner() {
  const s = x39Share();
  if (!s.total) {
    return '<div class="small muted">اكتب إجمالي الفاتورة فوق، وهحسبلك نصيب كل واحد على طول.</div>';
  }
  const rows = [];
  if (x39.tip) rows.push('<div class="x39-kv"><span class="k">الإجمالي مع ' + x39.tip + '٪ خدمة</span><span class="v">' + money(s.withTip) + '</span></div>');
  rows.push('<div class="x39-kv"><span class="k">عدد الناس</span><span class="v">' + s.ppl + '</span></div>');
  return '<div class="tiny muted" style="font-weight:700">نصيب كل واحد</div>' +
    '<div class="x39-big" style="margin:4px 0 10px">' + money(s.share) + '</div>' +
    rows.join('');
}

function x39Paint() {
  const out = document.getElementById('x39out');
  if (out) out.innerHTML = x39Inner();
  const pplEl = document.getElementById('x39ppl');
  if (pplEl) pplEl.textContent = x39.ppl;
  document.querySelectorAll('.x39-chip').forEach(function (c) {
    c.classList.toggle('on', parseInt(c.dataset.tip, 10) === x39.tip);
  });
  const saveBtn = document.getElementById('x39save');
  if (saveBtn) saveBtn.disabled = !(x39Share().total > 0);
  const minus = document.querySelector('[data-act="x39-minus"]');
  if (minus) minus.disabled = x39.ppl <= 1;
}

function openSplitSheet() {
  const tips = [0, 5, 10, 12, 15];
  openSheet(sheetHeader('قسّم الفاتورة', 'الإجمالي ÷ عدد الناس — بالخدمة لو فيه') +
    '<div class="field"><label for="x39total">إجمالي الفاتورة</label>' +
    '<input id="x39total" class="input" type="number" inputmode="decimal" placeholder="0" value="' + (x39.total || '') + '" data-autofocus></div>' +
    '<div class="field"><label>عدد الناس</label><div class="x39-ppl">' +
    '<button class="icon-btn" data-act="x39-minus" aria-label="أقل">−</button>' +
    '<b id="x39ppl">' + x39.ppl + '</b>' +
    '<button class="icon-btn" data-act="x39-plus" aria-label="أكتر">+</button></div></div>' +
    '<div class="field"><label>خدمة / ضريبة</label><div class="x39-chips">' +
    tips.map(function (t) {
      return '<button class="x39-chip' + (t === x39.tip ? ' on' : '') + '" data-act="x39-tip" data-tip="' + t + '">' + (t ? t + '٪' : 'بدون') + '</button>';
    }).join('') + '</div></div>' +
    '<div class="card pad x39-out" id="x39out">' + x39Inner() + '</div>' +
    '<button class="btn block x39-save" id="x39save" data-act="x39-save" style="margin-top:12px"' + (x39Share().total > 0 ? '' : ' disabled') + '>سجّل نصيبي كمصروف</button>',
    { onOpen: function (sheet) {
        const inp = sheet.querySelector('#x39total');
        if (inp) {
          inp.addEventListener('input', function () { x39.total = inp.value; x39Paint(); });
        }
      } });
}

/* ============ 3) كارت على الرئيسية + معالجة الأحداث ============ */
function x39Card() {
  const host = document.getElementById('view');
  if (!host) return;
  if (host.querySelector('[data-act="x39-open"]')) return;
  const cards = host.querySelectorAll('.card, button.card');
  let anchor = null;
  for (const c of cards) {
    if (/مصروف اليوم المتاح|اليوم المتاح/.test(c.textContent || '')) { anchor = c; break; }
  }
  const el = document.createElement('div');
  el.className = 'card pad x39-card';
  el.innerHTML = '<div class="row" style="gap:12px;align-items:center">' +
    '<div class="grow"><span class="t1">قسّم الفاتورة</span>' +
    '<span class="t2">إجمالي ÷ عدد الناس، وتقدر تسجّل نصيبك على طول</span></div>' +
    '<button class="btn sm soft" data-act="x39-open" style="min-height:44px;white-space:nowrap">افتح</button></div>';
  if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(el, anchor.nextSibling);
  else host.appendChild(el);
}

document.addEventListener('click', function (e) {
  const t = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
  if (!t) return;
  const act = t.dataset.act;
  if (act === 'x39-open') {
    e.preventDefault();
    x39.total = ''; x39.ppl = 2; x39.tip = 0;
    openSplitSheet();
  } else if (act === 'x39-minus') {
    x39.ppl = Math.max(1, x39.ppl - 1); x39Paint();
  } else if (act === 'x39-plus') {
    x39.ppl = Math.min(50, x39.ppl + 1); x39Paint();
  } else if (act === 'x39-tip') {
    x39.tip = parseInt(t.dataset.tip, 10) || 0; x39Paint();
  } else if (act === 'x39-save') {
    const s = x39Share();
    if (!s.total || !(s.share > 0)) return;
    openTxSheet();
    sheetForm.amount = String(Math.round(s.share * 100) / 100);
    sheetForm.note = 'نصيبي من فاتورة ' + money(s.total) + ' ÷ ' + s.ppl;
    renderTxSheet();
  }
}, true);

/* ============ 3b) أي توست ظاهر يتشال لحظة فتح الشيت ============ */
const _openSheet38 = openSheet;
openSheet = function (html, opts) {
  try {
    const t = document.getElementById('toast');
    if (t && !t.hidden) {
      t.classList.remove('show');
      setTimeout(function () { t.hidden = true; }, 200);
    }
  } catch (e) { }
  return _openSheet38(html, opts);
};

/* ============ 4) ربط ============ */
function x39Sweep() {
  try { x39FixText(document.getElementById('view')); } catch (e) { }
  try { x39FixText(document.getElementById('sheetBody')); } catch (e) { }
  try { x39Card(); } catch (e) { }
  try { x39Watch(); } catch (e) { }
}
function x39Watch() {
  const host = document.getElementById('view');
  if (!host || host.dataset.x39w) return;
  host.dataset.x39w = '1';
  new MutationObserver(function () { try { x39Sweep(); } catch (e) { } })
    .observe(host, { childList: true, subtree: true });
}

const _renderCore39 = render;
render = function () {
  _renderCore39();
  x39Sweep();
};
x39Sweep();
