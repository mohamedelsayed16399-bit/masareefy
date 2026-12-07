/* مصاريفي — وحدات إضافية 4: طرق الدفع وأكبر العمليات */
'use strict';

const PM_META = {
  cash:   { name: 'كاش',              icon: 'wallet', color: '#16A34A' },
  card:   { name: 'بطاقة',            icon: 'debts',  color: '#3B82F6' },
  wallet: { name: 'محفظة إلكترونية',  icon: 'phone',  color: '#8B5CF6' },
  other:  { name: 'أخرى',             icon: 'other',  color: '#94A3B8' }
};
const PM_ORDER = ['cash', 'card', 'wallet', 'other'];

function pmTotals(key) {
  const out = {};
  for (const t of state.tx) {
    if (t.type !== 'expense' || monthOf(t.date) !== key) continue;
    const m = PM_META[t.method] ? t.method : 'other';
    if (!out[m]) out[m] = { amount: 0, count: 0 };
    out[m].amount += Number(t.amount) || 0;
    out[m].count += 1;
  }
  return out;
}

function pmSectionHTML() {
  const cur = pmTotals(month);
  const prev = pmTotals(addMonths(month, -1));
  const rows = PM_ORDER.filter(m => (cur[m] || {}).amount > 0).sort((a, b) => cur[b].amount - cur[a].amount);
  if (!rows.length) return '';
  const total = rows.reduce((a, m) => a + cur[m].amount, 0);
  const maxV = Math.max(...rows.map(m => cur[m].amount), 1);
  return `<div class="section" id="pmSection">
    <div class="section-head"><h2>طرق الدفع</h2><span class="tiny muted">${monthLabel(month)}</span></div>
    <div class="card pad">
      ${rows.map(m => {
        const meta = PM_META[m];
        const a = cur[m].amount, b = (prev[m] || {}).amount || 0;
        const share = total > 0 ? Math.round((a / total) * 100) : 0;
        const w = Math.max(3, Math.round((a / maxV) * 100));
        const d = a - b;
        const dTxt = b === 0 ? 'أول شهر' : (Math.abs(d) < 1 ? 'زي الشهر اللي فات' : (d > 0 ? 'أعلى بـ ' + money(Math.abs(d)) : 'أقل بـ ' + money(Math.abs(d))));
        return `<div class="cat-row">
          <span class="avatar" style="background:${meta.color}1A;color:${meta.color}">${ic(meta.icon)}</span>
          <div class="body">
            <div class="l1"><span>${esc(meta.name)}</span><span>${num(a)} · ${share}٪</span></div>
            <div class="progress"><i style="width:${w}%;background:${meta.color}"></i></div>
            <div class="l2"><span class="${b === 0 ? 'muted' : (d > 0 ? 'tone-bad' : (d < 0 ? 'tone-good' : ''))}">${dTxt}</span><span>${pl(cur[m].count, 'عملية', 'عمليتين', 'عمليات', 'عملية')}</span></div>
          </div>
        </div>`;
      }).join('')}
    </div>
  </div>`;
}

function topTxSectionHTML() {
  const list = state.tx
    .filter(t => t.type === 'expense' && monthOf(t.date) === month)
    .slice()
    .sort((a, b) => (Number(b.amount) || 0) - (Number(a.amount) || 0))
    .slice(0, 5);
  if (!list.length) return '';
  const maxV = Number(list[0].amount) || 1;
  return `<div class="section" id="topTxSection">
    <div class="section-head"><h2>أكبر العمليات</h2><span class="tiny muted">${monthLabel(month)}</span></div>
    <div class="card pad">
      ${list.map(t => {
        const c = catOf(t);
        const w = Math.max(3, Math.round(((Number(t.amount) || 0) / maxV) * 100));
        return `<div class="cat-row">
          <span class="avatar" style="background:${c.color}1A">${ic(c.icon)}</span>
          <div class="body">
            <div class="l1"><span>${esc(t.note || c.name)}</span><span>${num(t.amount)}</span></div>
            <div class="progress"><i style="width:${w}%;background:${c.color}"></i></div>
            <div class="l2"><span>${esc(c.name)} · ${dayLabel(t.date)}</span><span>${t.receipt ? 'معاها صورة' : ''}</span></div>
          </div>
        </div>`;
      }).join('')}
    </div>
  </div>`;
}

function appendReportsExtras() {
  const root = document.getElementById('view');
  if (!root) return;
  const main = root.querySelector('main.page');
  if (!main || main.querySelector('#pmSection')) return;
  const html = pmSectionHTML() + topTxSectionHTML();
  if (!html) return;
  main.insertAdjacentHTML('beforeend', html);
}

const _renderCore18 = render;
render = function () {
  _renderCore18();
  try { if (view === 'reports') appendReportsExtras(); } catch (e) { console.error('extras18', e); }
};
