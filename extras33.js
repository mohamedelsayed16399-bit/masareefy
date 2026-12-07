/* مصاريفي — وحدات إضافية 33: وحدات القياس، قائمة الشهور بالدخل، مصاريف بتتكرر أوضح، تحذير تجاوز الحد */
'use strict';

/* ============ 1) وحدات حجم البيانات ============ */
stSizeLabel = function (bytes) {
  const b = Number(bytes) || 0;
  if (b >= 1024 * 1024) return (b / (1024 * 1024)).toFixed(1) + ' ميجابايت';
  if (b >= 1024) return Math.round(b / 1024) + ' كيلوبايت';
  return Math.round(b) + ' بايت';
};

/* ============ 2) قائمة الشهور: تعرض الدخل كمان ============ */
function x33RecordedIncomeOf(key) {
  let inc = 0;
  for (const t of state.tx) {
    if (t.type === 'income' && monthOf(t.date) === key) inc += Number(t.amount) || 0;
  }
  return round2(inc);
}
function x33PatchMonths() {
  const box = document.querySelector('.sheet .x55-months');
  if (!box) return;
  [...box.querySelectorAll('.mrow[data-key]')].forEach(row => {
    const key = row.getAttribute('data-key');
    const span = row.querySelector('span');
    if (!span || span.dataset.x33) return;
    let exp = 0;
    for (const t of state.tx) {
      if (t.type === 'expense' && monthOf(t.date) === key) exp += Number(t.amount) || 0;
    }
    exp = round2(exp);
    const inc = x33RecordedIncomeOf(key);
    span.dataset.x33 = '1';
    if (!exp && !inc) { span.textContent = 'مفيش حركة'; return; }
    span.innerHTML = (exp ? money(exp) + ' مصروف' : 'مفيش مصروف') + (inc ? ' · ' + money(inc) + ' دخل' : '');
  });
}

/* ============ 3) بطاقة «مصاريف بتتكرر» أوضح ============ */
function x33RecurringHTML() {
  const list = (typeof recurringCandidates === 'function') ? recurringCandidates() : [];
  if (!list || !list.length) return '';
  const total = round2(list.reduce((a, x) => a + (Number(x.amount) || 0), 0));
  const rows = list.map(x => {
    const c = CAT[x.cat] || CAT.other;
    const months = Number(x.months && x.months.size) || 0;
    const monthsTxt = months === 2 ? 'شهرين' : (months <= 10 ? months + ' شهور' : months + ' شهر');
    return `<div class="rec-row">
      <span class="avatar" style="background:${c.color}1A">${ic(c.icon)}</span>
      <div class="grow" style="min-width:0">
        <b style="overflow-wrap:anywhere">${esc(x.note || c.name)}</b>
        <div class="tiny muted">${money(x.amount)} في الشهر · ${monthsTxt}</div>
      </div>
      <button class="btn sm soft" data-act="fix-recurring" data-cat="${x.cat}" data-amount="${x.amount}" data-note="${esc(x.note || c.name)}">خليها ثابتة</button>
    </div>`;
  }).join('');
  return `<div class="section-head"><h2>مصاريف بتتكرر</h2><span class="tiny muted">حوّلها لثابتة</span></div>
  <div class="card pad">
    <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:4px">
      <span class="tiny muted">إجمالي المتكرر في الشهر</span>
      <b class="small tnum">${money(total)}</b>
    </div>
    ${rows}
  </div>`;
}

/* ============ 4) كارت «عدّيت الحد» ============ */
function x33OverLimit() {
  const host = document.getElementById('view');
  if (!host) return;
  const old = document.getElementById('x33-over');
  if (old) old.remove();
  if (month !== monthKey()) return;
  let over = [];
  try {
    const spent = spendByCat(month);
    Object.keys(spent).forEach(id => {
      const lim = limitFor(id, month);
      if (lim > 0 && spent[id] > lim + 0.5) over.push({ id, spent: spent[id], lim, diff: spent[id] - lim });
    });
  } catch (e) { return; }
  if (!over.length) return;
  over.sort((a, b) => b.diff - a.diff);
  const total = round2(over.reduce((a, x) => a + x.diff, 0));
  const rows = over.slice(0, 4).map(x => {
    const c = CAT[x.id] || CAT.other;
    return `<div class="row" style="gap:9px;padding:8px 0;border-bottom:1px solid var(--line);align-items:center">
      <span class="avatar" style="background:${c.color}1A;flex:0 0 auto">${ic(c.icon)}</span>
      <div class="grow" style="min-width:0">
        <div class="small" style="font-weight:700;overflow-wrap:anywhere">${esc(c.name)}</div>
        <div class="tiny muted">${num(x.spent)} من ${num(x.lim)}</div>
      </div>
      <b class="small tnum" style="color:var(--danger);flex:0 0 auto;white-space:nowrap">+${num(x.diff)}</b>
    </div>`;
  }).join('');
  const html = `<div class="section" id="x33-over">
    <div class="section-head"><h2>عدّيت الحد</h2><span class="tiny muted">${monthLabel(month)}</span></div>
    <div class="card pad">
      <div class="row" style="justify-content:space-between;align-items:center">
        <span class="small muted">فوق الحد بـ</span>
        <b class="tnum" style="color:var(--danger)">${money(total)}</b>
      </div>
      <div style="margin-top:6px">${rows}</div>
      <button class="btn ghost" style="width:100%;margin-top:10px;min-height:44px" data-act="go-budget">عدّل الحدود</button>
    </div>
  </div>`;
  const anchor = document.getElementById('x32-upcoming') || host.querySelector('[data-act="wallets"]');
  if (!anchor) return;
  anchor.insertAdjacentHTML('afterend', html);
}

function x33Decorate() {
  try { x33OverLimit(); } catch (e) { }
  try { x33PatchMonths(); } catch (e) { }
}

const x33BaseRender = render;
render = function () {
  x33BaseRender();
  x33Decorate();
};

recurringHTML = x33RecurringHTML;

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  if (el.dataset.act === 'x55-months') setTimeout(() => { try { x33PatchMonths(); } catch (err) { } }, 80);
}, true);

window.X33 = { over: x33OverLimit, months: x33PatchMonths, size: stSizeLabel };
