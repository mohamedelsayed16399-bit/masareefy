/* مصاريفي — وحدات إضافية 11: سلف وقروض */
'use strict';

function loansCfg() {
  if (!Array.isArray(state.loans)) state.loans = [];
  return state.loans;
}

function loanNorm(l) {
  if (!l || typeof l !== 'object') return null;
  const name = String(l.name || '').trim().slice(0, 40);
  const amount = round2(Number(l.amount));
  if (!name || !isFinite(amount) || amount <= 0) return null;
  const paid = round2(Math.max(0, Math.min(Number(l.paid) || 0, amount)));
  const date = /^\d{4}-\d{2}-\d{2}$/.test(String(l.date || '')) ? String(l.date).slice(0, 10) : todayStr();
  return {
    id: l.id || ('ln' + Math.random().toString(36).slice(2, 9)),
    name,
    dir: l.dir === 'in' ? 'in' : 'out',
    amount,
    paid,
    date,
    note: typeof l.note === 'string' ? l.note.slice(0, 80) : ''
  };
}

function loansAll() {
  return loansCfg().map(loanNorm).filter(Boolean);
}

function loansOpen() {
  return loansAll().filter(l => l.amount - l.paid > 0.009);
}

function loanRemain(l) {
  return round2(Math.max(0, l.amount - l.paid));
}

function loansTotals() {
  let lent = 0, borrowed = 0;
  loansOpen().forEach(l => {
    if (l.dir === 'out') lent += loanRemain(l); else borrowed += loanRemain(l);
  });
  return { lent: round2(lent), borrowed: round2(borrowed), net: round2(lent - borrowed), count: loansOpen().length };
}

function loansCountLabel(n) {
  if (n === 1) return 'سلفة واحدة';
  if (n === 2) return 'سلفتين';
  return n <= 10 ? n + ' سلف' : n + ' سلفة';
}

function loansCardHTML() {
  const t = loansTotals();
  if (!t.count) return '';
  const parts = [];
  if (t.lent > 0) parts.push('لك عند الناس ' + money(t.lent));
  if (t.borrowed > 0) parts.push('عليك للناس ' + money(t.borrowed));
  return `<div class="card pad" style="margin-bottom:12px">
    <div class="row" style="gap:12px;align-items:flex-start">
      <span style="color:var(--brand)">${ic('debts', 'xl')}</span>
      <div class="grow">
        <b class="small">سلف وقروض</b>
        <div class="tiny muted" style="margin-top:3px">${loansCountLabel(t.count)} مفتوحة — ${esc(parts.join(' · '))}</div>
      </div>
    </div>
    <button class="btn soft" style="width:100%;margin-top:10px" data-act="loans-open">شوف السلف</button>
  </div>`;
}

function loansSheet() {
  const list = loansOpen().sort((a, b) => loanRemain(b) - loanRemain(a));
  const t = loansTotals();
  const rows = list.map(l => `<div class="row" style="gap:10px;padding:10px 0;border-bottom:1px solid var(--line)">
      <span class="avatar" style="background:${l.dir === 'out' ? 'var(--ok)' : 'var(--danger)'}1A">${ic(l.dir === 'out' ? 'trendUp' : 'trendDown')}</span>
      <div class="grow" style="min-width:0">
        <div class="small" style="font-weight:700">${esc(l.name)}</div>
        <div class="tiny muted">${l.dir === 'out' ? 'ليه عندك' : 'عليك له'} · ${shortDate(l.date)}${l.paid > 0 ? ' · اتسدد ' + money(l.paid) : ''}</div>
      </div>
      <div style="text-align:left">
        <div class="small" style="font-weight:700;color:${l.dir === 'out' ? 'var(--ok)' : 'var(--danger)'}">${money(loanRemain(l))}</div>
        <div class="row" style="gap:6px;margin-top:4px">
          <button class="link tiny" data-act="loan-pay" data-id="${l.id}" style="font-weight:700">سدّد جزء</button>
          <button class="link tiny" data-act="loan-settle" data-id="${l.id}" style="color:var(--muted);font-weight:700">خلصت</button>
        </div>
      </div>
    </div>`).join('');

  openSheet(`${sheetHeader('سلف وقروض', 'الفلوس اللي ليك واللي عليك')}
    <div class="card pad" style="margin-bottom:12px">
      <div class="row" style="justify-content:space-between;padding:4px 0">
        <span class="small muted">لك عند الناس</span><b class="small tone-good">${money(t.lent)}</b></div>
      <div class="row" style="justify-content:space-between;padding:4px 0">
        <span class="small muted">عليك للناس</span><b class="small tone-bad">${money(t.borrowed)}</b></div>
      <div class="row" style="justify-content:space-between;padding:8px 0 2px;border-top:1px solid var(--line);margin-top:6px">
        <span class="small" style="font-weight:700">الصافي</span>
        <b style="font-size:18px" class="${t.net >= 0 ? 'tone-good' : 'tone-bad'}">${money(Math.abs(t.net))} ${t.net >= 0 ? 'لك' : 'عليك'}</b></div>
    </div>
    ${list.length ? `<div class="card pad" style="margin-bottom:12px">${rows}</div>` : `<div class="card pad" style="margin-bottom:12px"><div class="empty" style="padding:10px 4px">
        <div class="art">${ic('debts', 'xl')}</div><h3>مفيش سلف مفتوحة</h3>
        <p>سجّل أي فلوس سلفتها لحد أو استلفتها، وتابع السداد هنا. السلف مش بتتحسب مصاريف.</p>
      </div></div>`}
    <button class="btn" style="width:100%" data-act="loan-new">${ic('plus')} سلفة جديدة</button>`);
}

function loanNewSheet() {
  openSheet(`${sheetHeader('سلفة جديدة', 'سجّل الفلوس اللي سلفتها أو استلفتها')}
    <div class="field"><label for="lnName">الاسم</label>
      <input id="lnName" data-autofocus class="input" maxlength="40" placeholder="مثال: أحمد"></div>
    <div class="field"><label for="lnDir">النوع</label>
      <select id="lnDir" class="input">
        <option value="out">سلفته — ليا عنده</option>
        <option value="in">استلفت — عليا له</option>
      </select></div>
    <div class="row-2">
      <div class="field"><label for="lnAmount">المبلغ</label>
        <input id="lnAmount" class="input" type="text" inputmode="decimal" placeholder="0"></div>
      <div class="field"><label for="lnDate">التاريخ</label>
        <input id="lnDate" class="input" type="date" value="${todayStr()}"></div>
    </div>
    <div class="field"><label for="lnNote">ملاحظة (اختياري)</label>
      <input id="lnNote" class="input" maxlength="80" placeholder="مثال: سلفة الشهر"></div>
    <div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">إلغاء</button><button class="btn" data-act="loan-save">حفظ</button></div>`);
}

function loanSave() {
  const name = (document.getElementById('lnName').value || '').trim();
  const dir = document.getElementById('lnDir').value === 'in' ? 'in' : 'out';
  const amount = round2(parseFloat(String(document.getElementById('lnAmount').value || '').replace(',', '.')));
  const date = document.getElementById('lnDate').value || todayStr();
  const note = (document.getElementById('lnNote').value || '').trim();
  if (!name) { toast('اكتب الاسم'); return; }
  if (!isFinite(amount) || amount <= 0) { toast('اكتب مبلغ صحيح'); return; }
  if (amount > 100000000) { toast('المبلغ كبير جدًا'); return; }
  loansCfg().push({ id: 'ln' + Math.random().toString(36).slice(2, 9), name, dir, amount, paid: 0, date, note });
  save(); render(); loansSheet();
  toast('تم تسجيل السلفة');
}

function loanPaySheet(id) {
  const l = loansAll().find(x => x.id === id);
  if (!l) { toast('السلفة مش موجودة'); return; }
  openSheet(`${sheetHeader('سداد جزء', esc(l.name))}
    <div class="card pad" style="margin-bottom:12px">
      <div class="row" style="justify-content:space-between"><span class="small muted">المتبقي</span><b class="small">${money(loanRemain(l))}</b></div>
    </div>
    <div class="field"><label for="lpAmount">المبلغ المسدد</label>
      <input id="lpAmount" data-autofocus class="input" type="text" inputmode="decimal" value="${loanRemain(l)}"></div>
    <div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">إلغاء</button><button class="btn" data-act="loan-pay-save" data-id="${l.id}">سجّل السداد</button></div>`);
}

function loanPaySave(id) {
  const l = loansCfg().find(x => x.id === id);
  if (!l) return;
  const raw = parseFloat(String(document.getElementById('lpAmount').value || '').replace(',', '.'));
  const val = round2(raw);
  if (!isFinite(val) || val <= 0) { toast('اكتب مبلغ صحيح'); return; }
  const remain = round2(Number(l.amount) - (Number(l.paid) || 0));
  if (val > remain + 0.009) { toast('المبلغ أكبر من المتبقي (' + money(remain) + ')'); return; }
  l.paid = round2((Number(l.paid) || 0) + val);
  save(); render(); loansSheet();
  toast(val >= remain - 0.009 ? 'خلصت السلفة' : 'اتسدد ' + money(val));
}

function loanSettle(id) {
  const l = loansCfg().find(x => x.id === id);
  if (!l) return;
  l.paid = round2(Number(l.amount) || 0);
  save(); render(); loansSheet();
  toast('خلصت السلفة');
}

function decorate25() {
  const root = document.getElementById('view');
  if (!root) return;
  if (view === 'home') {
    if (root.querySelector('[data-act="loans-open"]')) return;
    const html = loansCardHTML();
    if (!html) return;
    const daily = root.querySelector('.daily-card');
    const anchor = (daily && daily.closest('.section')) || root.querySelector('.section');
    if (anchor) anchor.insertAdjacentHTML('beforebegin', html);
  } else if (view === 'settings') {
    const card = root.querySelector('.card.pad');
    if (!card || card.querySelector('[data-act="loans-info"]')) return;
    const t = loansTotals();
    const sub = t.count
      ? loansCountLabel(t.count) + ' · ' + (t.net >= 0 ? 'لك ' + money(t.net) : 'عليك ' + money(Math.abs(t.net)))
      : 'مفيش سلف مفتوحة';
    card.insertAdjacentHTML('beforeend', `<button class="setting" data-act="loans-info">
      <span class="ic">${ic('debts')}</span>
      <span class="tx"><span class="t1">سلف وقروض</span><span class="t2">${esc(sub)}</span></span>
      <span class="arrow">←</span></button>`);
  }
}

const _render25 = render;
render = function () {
  _render25();
  try { decorate25(); } catch (e) { console.error('extras25 render', e); }
};

/* النسخة الاحتياطية: الدمج بيجيب السلف كمان */
const _rs9Apply25 = rs9Apply;
rs9Apply = function (mode) {
  try {
    const p = window.RS9_TEST && window.RS9_TEST.pending();
    if (mode === 'merge' && p && p.raw && Array.isArray(p.raw.loans)) {
      state.loans = Array.isArray(state.loans) ? state.loans : [];
      p.raw.loans.forEach(x => {
        const n = loanNorm(x);
        if (n && !state.loans.some(c => c.id === n.id)) state.loans.push(n);
      });
    }
  } catch (e) { console.error('extras25 merge loans', e); }
  return _rs9Apply25(mode);
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const a = el.dataset.act;
  if (a === 'loans-open' || a === 'loans-info') loansSheet();
  else if (a === 'loan-new') loanNewSheet();
  else if (a === 'loan-save') loanSave();
  else if (a === 'loan-pay') loanPaySheet(el.dataset.id);
  else if (a === 'loan-pay-save') loanPaySave(el.dataset.id);
  else if (a === 'loan-settle') loanSettle(el.dataset.id);
});

window.LOANS_TEST = { open: loansOpen, totals: loansTotals, sheet: loansSheet, save: loanSave, pay: loanPaySave, settle: loanSettle };
