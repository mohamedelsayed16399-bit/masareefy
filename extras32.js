/* مصاريفي — وحدات إضافية 32: منع قطع نص العمليات + تحذير الرصيد السالب + جاي عليك + توضيح الدخل */
'use strict';

/* ============ 1) منع قطع نص صف العملية على الشاشات الضيقة ============ */
(function x32CSS() {
  const st = document.createElement('style');
  st.id = 'x32-style';
  st.textContent = `
  @media (max-width:430px){
    .tx-list .tx{align-items:flex-start!important}
    .tx-list .tx .t2{white-space:normal!important;overflow:visible!important;text-overflow:clip!important;line-height:1.45;overflow-wrap:anywhere}
    .tx-list .tx .t1{white-space:normal!important;overflow:visible!important;text-overflow:clip!important;overflow-wrap:anywhere}
  }`;
  document.head.appendChild(st);
})();

/* ============ 2) تحذير الرصيد السالب في بطاقة المحافظ ============ */
function x32WalletWarn() {
  const card = document.querySelector('#view [data-act="wallets"]');
  if (!card) return;
  if (card.querySelector('[data-x32="neg"]')) return;
  let neg = [];
  try {
    METHODS.forEach(m => { const b = methodBalance(m.id); if (b < -0.5) neg.push(m.name); });
  } catch (e) { return; }
  if (!neg.length) return;
  card.insertAdjacentHTML('beforeend',
    `<div class="tiny" data-x32="neg" style="margin-top:8px;color:var(--danger);font-weight:700">${esc(neg.join(' و '))} برصيد سالب — اضغط لتعديل الرصيد الابتدائي.</div>`);
}

/* ============ 3) جاي عليك: مصاريف ثابتة خلال 7 أيام ============ */
function x32Upcoming() {
  const host = document.getElementById('view');
  if (!host) return;
  const old = document.getElementById('x32-upcoming');
  if (old) old.remove();
  if (month !== monthKey()) return;
  if (!state.fixed || !state.fixed.length) return;
  const today = new Date().getDate();
  const dim = daysInMonth(monthKey());
  const items = [];
  state.fixed.forEach(fx => {
    if (fx.active === false) return;
    const day = Number(fx.day) || 1;
    if (day <= today) return;
    const gap = day - today;
    if (gap > 7) return;
    const done = state.tx.some(t => t.fixedId === fx.id && monthOf(t.date) === monthKey());
    if (done) return;
    items.push({ fx, day, gap });
  });
  if (!items.length) return;
  items.sort((a, b) => a.day - b.day);
  const total = items.reduce((a, x) => a + (Number(x.fx.amount) || 0), 0);
  const rows = items.map(x => `<div class="row" style="gap:9px;padding:9px 0;border-bottom:1px solid var(--line);align-items:center">
      <span class="tiny muted" style="flex:0 0 auto;text-align:center;background:var(--bg-2);border-radius:9px;padding:5px 7px;white-space:nowrap">${x.gap === 1 ? 'بكرة' : pl(x.gap, 'يوم', 'يومين', 'أيام', 'يوم')}</span>
      <div class="grow" style="min-width:0">
        <div class="small" style="font-weight:700;overflow-wrap:anywhere">${esc(x.fx.title || 'مصروف ثابت')}</div>
        <div class="tiny muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc((CAT[x.fx.cat] || CAT.other).name)}</div>
      </div>
      <b class="small tnum" style="flex:0 0 auto;white-space:nowrap">${money(x.fx.amount)}</b>
      <button class="btn sm soft" data-act="record-fixed" data-id="${esc(x.fx.id)}" style="flex:0 0 auto;min-height:44px;padding:8px 12px">سجّل</button>
    </div>`).join('');
  const html = `<div class="section" id="x32-upcoming">
    <div class="section-head"><h2>جاي عليك</h2><span class="tiny muted">خلال 7 أيام</span></div>
    <div class="card pad">
      <div class="row" style="justify-content:space-between;align-items:center">
        <span class="small muted">إجمالي اللي جاي</span>
        <b class="tnum">${money(total)}</b>
      </div>
      <div style="margin-top:6px">${rows}</div>
    </div>
  </div>`;
  const due = host.querySelector('.due-card');
  const anchor = due ? (due.closest('.section') || due) : host.querySelector('[data-act="wallets"]');
  if (!anchor) return;
  anchor.insertAdjacentHTML('afterend', html);
}

/* ============ 4) توضيح الدخل في الإعدادات ============ */
function x32SettingsIncome() {
  if (typeof view === 'undefined' || view !== 'settings') return;
  const rows = [...document.querySelectorAll('#view .setting')];
  const row = rows.find(r => /الدخل الشهري/.test(r.textContent || ''));
  if (!row) return;
  if (row.querySelector('[data-x32="inc"]')) return;
  const base = Number(state.settings.income) || 0;
  const rec = (typeof x31RecordedIncome === 'function') ? x31RecordedIncome(monthKey()) : 0;
  if (!(rec > base + 0.5)) return;
  const t2 = row.querySelector('.t2');
  if (!t2) return;
  t2.insertAdjacentHTML('beforeend',
    `<span data-x32="inc" style="display:block;margin-top:2px;color:var(--brand);font-weight:700">الشهر ده الدخل المسجّل ${money(rec)} — الأرقام بتتحسب على المسجّل.</span>`);
}

function x32Decorate() {
  try { x32WalletWarn(); } catch (e) { }
  try { x32Upcoming(); } catch (e) { }
  try { x32SettingsIncome(); } catch (e) { }
}

const x32BaseRender = render;
render = function () {
  x32BaseRender();
  x32Decorate();
};

window.X32 = { upcoming: x32Upcoming, decorate: x32Decorate };
