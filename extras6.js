/* مصاريفي — وحدات إضافية 6: فلتر بالفترة والمبلغ */
'use strict';

let txRange = null;

function trActive() {
  if (!txRange) return false;
  return !!(txRange.from || txRange.to || txRange.min !== '' || txRange.max !== '');
}

function trApply(t) {
  if (!trActive()) return true;
  if (txRange.from && t.date < txRange.from) return false;
  if (txRange.to && t.date > txRange.to) return false;
  const amt = Number(t.amount) || 0;
  if (txRange.min !== '' && amt < Number(txRange.min)) return false;
  if (txRange.max !== '' && amt > Number(txRange.max)) return false;
  return true;
}

const _filteredTxns20 = filteredTxns;
filteredTxns = function () {
  const list = _filteredTxns20();
  if (!trActive()) return list;
  return list.filter(trApply);
};

function trLabel() {
  if (!trActive()) return '';
  const parts = [];
  if (txRange.from || txRange.to) parts.push((txRange.from ? shortDate(txRange.from) : 'البداية') + ' ← ' + (txRange.to ? shortDate(txRange.to) : 'النهاردة'));
  if (txRange.min !== '' && txRange.max !== '') parts.push('من ' + num(txRange.min) + ' لـ ' + num(txRange.max));
  else if (txRange.min !== '') parts.push('أكتر من ' + num(txRange.min));
  else if (txRange.max !== '') parts.push('أقل من ' + num(txRange.max));
  return parts.join(' · ');
}

function shortDate(d) {
  const p = String(d || '').split('-');
  if (p.length !== 3) return d;
  return p[2] + '/' + p[1];
}

function openRangeSheet() {
  const r = txRange || { from: '', to: '', min: '', max: '' };
  openSheet(`${sheetHeader('فلتر بالفترة', 'حدد مدى تاريخي أو مبلغ')}
    <div class="chips" style="margin-bottom:12px">
      <button class="chip" data-act="tr-preset" data-v="7">آخر ٧ أيام</button>
      <button class="chip" data-act="tr-preset" data-v="30">آخر ٣٠ يوم</button>
      <button class="chip" data-act="tr-preset" data-v="m0">الشهر ده</button>
      <button class="chip" data-act="tr-preset" data-v="m1">الشهر اللي فات</button>
    </div>
    <div class="row-2" style="flex-wrap:wrap">
      <div class="field" style="min-width:0;flex:1 1 120px"><label for="trFrom">من تاريخ</label>
        <input id="trFrom" class="input" type="date" style="min-width:0;width:100%" value="${esc(r.from || '')}" max="${todayStr()}"></div>
      <div class="field" style="min-width:0;flex:1 1 120px"><label for="trTo">إلى تاريخ</label>
        <input id="trTo" class="input" type="date" style="min-width:0;width:100%" value="${esc(r.to || '')}" max="${todayStr()}"></div>
    </div>
    <div class="row-2" style="flex-wrap:wrap">
      <div class="field" style="min-width:0;flex:1 1 120px"><label for="trMin">من مبلغ</label>
        <input id="trMin" class="input" type="text" inputmode="decimal" placeholder="مثال: 100" value="${esc(String(r.min === '' ? '' : r.min))}"></div>
      <div class="field" style="min-width:0;flex:1 1 120px"><label for="trMax">لـ مبلغ</label>
        <input id="trMax" class="input" type="text" inputmode="decimal" placeholder="مثال: 500" value="${esc(String(r.max === '' ? '' : r.max))}"></div>
    </div>
    <div class="tiny muted" style="margin:2px 2px 12px">الفلتر بيدوّر في كل الشهور — لو عايز ترجع لشهر واحد امسح الفلتر.</div>
    <div class="sheet-actions">
      <button class="btn ghost" data-act="tr-clear">امسح الفلتر</button>
      <button class="btn" data-act="tr-save">طبّق الفلتر</button>
    </div>`);
}

function trRead() {
  const from = (document.getElementById('trFrom') || {}).value || '';
  const to = (document.getElementById('trTo') || {}).value || '';
  const minRaw = String((document.getElementById('trMin') || {}).value || '').replace(',', '.').trim();
  const maxRaw = String((document.getElementById('trMax') || {}).value || '').replace(',', '.').trim();
  const min = minRaw === '' ? '' : (isFinite(parseFloat(minRaw)) ? parseFloat(minRaw) : '');
  const max = maxRaw === '' ? '' : (isFinite(parseFloat(maxRaw)) ? parseFloat(maxRaw) : '');
  return { from, to, min, max };
}

function trSave() {
  const r = trRead();
  if (r.from && r.to && r.from > r.to) { toast('تاريخ البداية بعد النهاية'); return; }
  if (r.min !== '' && r.max !== '' && Number(r.min) > Number(r.max)) { toast('أقل مبلغ أكبر من أكبر مبلغ'); return; }
  if (!r.from && !r.to && r.min === '' && r.max === '') { txRange = null; }
  else { txRange = r; txnFilter.all = true; }
  save(); closeSheet(); render();
  toast(trActive() ? 'الفلتر شغال — ' + trLabel() : 'تم مسح الفلتر');
}

function trPreset(v) {
  const d = new Date();
  const iso = (x) => x.toISOString().slice(0, 10);
  if (v === '7' || v === '30') {
    const days = Number(v);
    const from = new Date(d.getTime() - (days - 1) * 86400000);
    txRange = { from: iso(from), to: iso(d), min: '', max: '' };
  } else if (v === 'm0' || v === 'm1') {
    const base = v === 'm0' ? monthKey() : addMonths(monthKey(), -1);
    const dim = daysInMonth(base);
    txRange = { from: base + '-01', to: base + '-' + String(dim).padStart(2, '0'), min: '', max: '' };
  }
  txnFilter.all = true;
  save(); closeSheet(); render();
  toast('الفلتر شغال — ' + trLabel());
}

function trDecorate() {
  if (view !== 'txns') return;
  const root = document.getElementById('view');
  if (!root) return;
  const chips = root.querySelector('.chips');
  if (!chips) return;
  if (trActive() && !chips.querySelector('[data-act="tr-open"]')) {
    chips.insertAdjacentHTML('afterbegin', `<button class="chip" data-act="tr-open" aria-pressed="true">${esc(trLabel())} ✕</button>`);
  } else if (!trActive() && !chips.querySelector('[data-act="tr-open"]')) {
    chips.insertAdjacentHTML('afterbegin', `<button class="chip" data-act="tr-open" aria-pressed="false">فلتر بالفترة</button>`);
  }
}

const _renderCore20 = render;
render = function () {
  _renderCore20();
  try { trDecorate(); } catch (e) { console.error('extras20', e); }
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  switch (el.dataset.act) {
    case 'tr-open': if (trActive()) { txRange = null; save(); render(); toast('تم مسح الفلتر'); } else openRangeSheet(); break;
    case 'tr-preset': trPreset(el.dataset.v); break;
    case 'tr-save': trSave(); break;
    case 'tr-clear': txRange = null; save(); closeSheet(); render(); toast('تم مسح الفلتر'); break;
    default: return;
  }
});
