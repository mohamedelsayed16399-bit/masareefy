/* مصاريفي — وحدات إضافية 35: أرقام المحافظ ما تتداخلش، بحث في كل الشهور، هدف واحد بعرض كامل، هدف التوفير الشهري */
'use strict';

/* ============ 1) كارت المحافظ: 2×2 والأرقام جوه حدودها ============ */
walletsCardHTML = function () {
  const cfg = (typeof walletsCfg === 'function') ? walletsCfg() : {};
  const hasStart = METHODS.some(m => Number((cfg[m.id] || {}).start) > 0);
  const cells = METHODS.map(m => {
    const bal = methodBalance(m.id);
    return `<span class="x35-cell">
      <span class="x35-wname">${m.name}</span>
      <b class="tnum x35-wbal" style="color:${bal < 0 ? 'var(--danger)' : 'var(--ink)'}">${money(bal)}</b>
    </span>`;
  }).join('');
  return `<button class="card pad" data-act="wallets" style="display:block;width:100%;text-align:right;cursor:pointer">
    <div class="row" style="justify-content:space-between;align-items:center;gap:8px">
      <span class="tiny muted" style="font-weight:700">محافظك</span>
      <span class="tiny muted" style="text-align:left">${hasStart ? 'اضغط للإدارة والتحويل' : 'حدّد أرصدتك الابتدائية'}</span>
    </div>
    <div class="x35-wal">${cells}</div>
  </button>`;
};

(function () {
  if (document.getElementById('extras35-css')) return;
  const css = [
    '.x35-wal{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-top:9px}',
    '.x35-cell{min-width:0;background:var(--bg-2);border-radius:11px;padding:8px 9px;text-align:center;display:flex;flex-direction:column;justify-content:space-between;gap:3px}',
    '.x35-wname{display:block;font-size:10.5px;line-height:1.3;color:var(--muted);font-weight:600;overflow-wrap:anywhere}',
    '.x35-wbal{display:block;font-size:13.5px;line-height:1.25;white-space:nowrap;letter-spacing:-.2px;font-variant-numeric:tabular-nums}',
    '.goals-strip>.goal-mini:only-child{grid-column:1/-1}',
    '.goals-strip>.goal-mini:only-child .row:last-child{flex-wrap:nowrap!important;gap:8px!important}',
    '.goals-strip>.goal-mini:only-child .row:last-child>.tiny{flex:0 1 auto!important;white-space:nowrap!important;font-size:12px!important;line-height:1.4!important}',
    '.goals-strip>.goal-mini:only-child .row:last-child>.btn{flex:0 0 auto!important;min-height:44px}'
  ].join('');
  const s = document.createElement('style');
  s.id = 'extras35-css';
  s.textContent = css;
  document.head.appendChild(s);
})();

/* ============ 2) البحث: لو مفيش نتائج في الشهر، قول إن فيه في شهور تانية ============ */
function x35CountOtherMonths() {
  if (typeof filteredTxns !== 'function' || typeof txnFilter === 'undefined') return 0;
  const wasAll = txnFilter.all;
  txnFilter.all = true;
  let n = 0;
  try { n = filteredTxns().length; } catch (e) { n = 0; }
  txnFilter.all = wasAll;
  return n;
}

function x35SearchHint() {
  if (typeof view === 'undefined' || view !== 'txns') return;
  const host = document.getElementById('view');
  if (!host) return;
  if (!txnFilter.q || txnFilter.all) return;
  if (host.querySelector('[data-x35="allm"]')) return;
  if (host.querySelector('.tx')) return;
  const empty = host.querySelector('.empty');
  if (!empty) return;
  if ((empty.textContent || '').indexOf('مفيش عمليات هنا') < 0) return;
  const n = x35CountOtherMonths();
  if (!n) return;
  const p = empty.querySelector('p');
  if (p) p.textContent = 'مفيش نتائج في ' + monthLabel(txnFilter.month) + '، بس فيه ' + pl(n, 'عملية', 'عمليتين', 'عمليات', 'عملية') + ' في شهور تانية.';
  const btn = empty.querySelector('button');
  const html = `<button class="btn soft" data-x35="allm" style="margin-top:4px">${ic('search')} مفيش في ${monthLabel(txnFilter.month)} — دوّر في كل الشهور (${n})</button>`;
  if (btn) btn.insertAdjacentHTML('beforebegin', html); else empty.insertAdjacentHTML('beforeend', html);
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-x35="allm"]');
  if (!el) return;
  txnFilter.all = true;
  render();
}, true);

/* ============ 3) هدف التوفير الشهري ============ */
function x35SavedNow() {
  const k = monthKey();
  const inc = monthIncome(k) || 0;
  let spent = 0;
  try {
    for (const t of state.tx) {
      if (t.type === 'expense' && monthOf(t.date) === k) spent += Number(t.amount) || 0;
    }
  } catch (e) { }
  return round2(inc - spent);
}

function x35GoalCard() {
  if (typeof view === 'undefined' || view !== 'budget') return;
  const host = document.getElementById('view');
  if (!host) return;
  if (document.getElementById('x35-save')) return;
  const target = Number((state.settings || {}).saveGoal) || 0;
  const saved = x35SavedNow();
  const inc = monthIncome(monthKey()) || 0;
  const p = target > 0 ? Math.max(0, Math.min(100, Math.round((saved / target) * 100))) : 0;
  const left = target > 0 ? Math.max(0, target - saved) : 0;
  const daysLeft = Math.max(1, daysInMonth(monthKey()) - daysElapsed(monthKey()));
  const perDay = left > 0 ? Math.ceil(left / daysLeft) : 0;
  const done = target > 0 && saved >= target;

  const body = target > 0
    ? `<div class="row" style="justify-content:space-between;align-items:flex-end">
        <div style="min-width:0">
          <div class="tiny muted">هدفك للشهر</div>
          <b class="tnum" style="font-size:20px;white-space:nowrap">${money(target)}</b>
        </div>
        <div class="tiny" style="text-align:left;font-weight:800;color:${done ? 'var(--ok)' : 'var(--brand)'}">${p}٪</div>
      </div>
      <div class="progress" style="height:7px;margin-top:8px"><i style="width:${p}%;background:${done ? 'var(--ok)' : 'var(--brand)'}"></i></div>
      <div class="row" style="justify-content:space-between;padding:8px 0 0;gap:8px">
        <span class="tiny muted">وفّرت لحد دلوقتي</span>
        <b class="small tnum" style="white-space:nowrap">${money(Math.max(0, saved))}</b>
      </div>
      <div class="tiny" style="margin-top:6px;line-height:1.5;color:${done ? 'var(--ok)' : 'var(--ink)'};font-weight:${done ? '800' : '400'}">
        ${done ? 'وصلت للهدف ✓ خلّي الباقي زي ما هو' : 'محتاج تحوش ' + money(perDay) + ' في اليوم عشان توصل (' + pl(daysLeft, 'يوم باقي', 'يومين باقيين', 'أيام باقية', 'يوم باقي') + ')'}
      </div>
      <button class="btn soft" data-x35="edit" style="margin-top:10px">تعديل الهدف</button>`
    : `<div class="tiny muted" style="line-height:1.6">حدّد مبلغ تحب تحوشه الشهر ده، وأنا أتابع معاك الباقي يوم بيوم.</div>
      <button class="btn soft" data-x35="edit" style="margin-top:10px">حدّد هدف التوفير</button>`;

  const html = `<div class="section" id="x35-save">
    <div class="section-head"><h2>هدف التوفير</h2><span class="tiny muted">${target > 0 ? (inc > 0 ? Math.round((target / inc) * 100) + '٪ من دخلك' : 'شهري') : 'شهري'}</span></div>
    <div class="card pad">${body}</div>
  </div>`;
  const anchor = document.getElementById('x34-commit') || host.querySelector('.stat-grid') || host.querySelector('.card');
  if (!anchor) return;
  anchor.insertAdjacentHTML('afterend', html);
}

function x35OpenGoalSheet() {
  const cur = Number((state.settings || {}).saveGoal) || 0;
  const inc = monthIncome(monthKey()) || 0;
  const presets = inc > 0 ? [10, 20, 30].map(p => Math.round(inc * p / 100 / 50) * 50) : [500, 1000, 2000];
  openSheet(`${sheetHeader('هدف التوفير', 'المبلغ اللي تحب تحوشه كل شهر')}
    <div class="amount-field"><input id="x35GoalAmt" data-autofocus type="text" inputmode="decimal" value="${cur || ''}" placeholder="0" aria-label="هدف التوفير"><span class="cur">ج.م</span></div>
    <div class="quick-amts">${presets.filter((v, i, a) => a.indexOf(v) === i).map(v => `<button data-x35="quick" data-v="${v}">${num(v)}</button>`).join('')}</div>
    <div class="sheet-actions">
      ${cur ? '<button class="btn danger" data-x35="clear">إزالة</button>' : ''}
      <button class="btn" data-x35="save">حفظ</button>
    </div>`);
}

function x35SaveGoal(v) {
  const val = round2(Number(v) || 0);
  if (!(val > 0)) { toast('اكتب مبلغ أكبر من صفر'); const a = document.getElementById('x35GoalAmt'); if (a) a.focus(); return; }
  state.settings = state.settings || {};
  state.settings.saveGoal = val;
  save();
  closeSheet();
  toast('هدف التوفير اتحدد: ' + money(val));
  render();
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-x35]');
  if (!el) return;
  const act = el.getAttribute('data-x35');
  if (act === 'edit') { e.preventDefault(); x35OpenGoalSheet(); return; }
  if (act === 'quick') {
    const inp = document.getElementById('x35GoalAmt');
    if (inp) { inp.value = el.getAttribute('data-v'); inp.dispatchEvent(new Event('input', { bubbles: true })); }
    return;
  }
  if (act === 'clear') {
    state.settings = state.settings || {};
    state.settings.saveGoal = 0;
    save(); closeSheet(); toast('تم إلغاء هدف التوفير'); render();
    return;
  }
  if (act === 'save') {
    const inp = document.getElementById('x35GoalAmt');
    let v = inp ? inp.value : '';
    if (typeof evalAmount === 'function') { const ev = evalAmount(v); if (isFinite(ev)) v = ev; }
    x35SaveGoal(v);
  }
}, true);

/* ============ التشغيل بعد كل render ============ */
function x35Decorate() {
  try { x35SearchHint(); } catch (e) { }
  try { x35GoalCard(); } catch (e) { }
}

const x35BaseRender = render;
render = function () {
  x35BaseRender();
  x35Decorate();
};

window.X35 = { goal: x35GoalCard, search: x35SearchHint, saved: x35SavedNow };
