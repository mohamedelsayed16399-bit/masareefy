/* مصاريفي — وحدات إضافية 9: استرجاع آمن للنسخة الاحتياطية + تصدير الشهر */
'use strict';

/* ---------- أدوات ---------- */
const RS_DATE = /^\d{4}-\d{2}-\d{2}$/;

function rs9Money(n) { return money(round2(Number(n) || 0)); }

function rs9NormTx(t) {
  if (!t || typeof t !== 'object') return null;
  const date = String(t.date || '').slice(0, 10);
  const amount = round2(Number(t.amount));
  if (!RS_DATE.test(date)) return null;
  if (!isFinite(amount) || amount <= 0) return null;
  return {
    id: t.id || ('rs' + Math.random().toString(36).slice(2, 9)),
    type: t.type === 'income' ? 'income' : 'expense',
    amount,
    date,
    cat: t.cat || 'other',
    method: t.method || 'cash',
    note: typeof t.note === 'string' ? t.note.slice(0, 120) : '',
    photo: t.photo || '',
    createdAt: t.createdAt || Date.now()
  };
}

function rs9Validate(data) {
  if (!data || typeof data !== 'object') return { ok: false, err: 'الملف مش نسخة احتياطية من مصاريفي' };
  if (!Array.isArray(data.tx)) return { ok: false, err: 'الملف مش فيه عمليات — مش نسخة من مصاريفي' };
  const tx = [];
  let bad = 0;
  data.tx.forEach(t => { const n = rs9NormTx(t); if (n) tx.push(n); else bad++; });
  if (!tx.length) return { ok: false, err: 'مفيش ولا عملية صالحة في الملف' };
  const dates = tx.map(t => t.date).sort();
  let inc = 0, exp = 0;
  tx.forEach(t => { if (t.type === 'income') inc += t.amount; else exp += t.amount; });
  const catSet = new Set(tx.map(t => t.cat));
  const stats = {
    count: tx.length,
    bad,
    from: dates[0],
    to: dates[dates.length - 1],
    inc: round2(inc),
    exp: round2(exp),
    cats: catSet.size,
    wallets: data.wallets && typeof data.wallets === 'object' ? Object.keys(data.wallets).length : 0,
    budgets: data.budgets && typeof data.budgets === 'object' ? Object.keys(data.budgets).length : 0,
    goals: Array.isArray(data.goals) ? data.goals.length : 0,
    fixed: Array.isArray(data.fixed) ? data.fixed.length : 0,
    exportedAt: typeof data.exportedAt === 'string' ? data.exportedAt : '',
    savedAt: typeof data.savedAt === 'string' ? data.savedAt : ''
  };
  return { ok: true, tx, stats, raw: data };
}

/* ---------- المعاينة ---------- */
let RS9 = null;

function rs9Count(n, one, few) {
  if (n === 1) return one;
  if (n === 2) return 'عمليتين';
  return n <= 10 ? n + ' ' + few : n + ' ' + one;
}

function rs9Row(label, value) {
  return `<div class="row" style="justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid var(--line)">
    <span class="small muted">${esc(label)}</span><b class="small">${esc(value)}</b></div>`;
}

function rs9Preview(parsed) {
  RS9 = parsed;
  const s = parsed.stats;
  const when = s.exportedAt ? new Date(s.exportedAt) : (s.savedAt ? new Date(s.savedAt) : null);
  const whenTxt = when && !isNaN(when.getTime()) ? when.toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' }) : 'غير معروف';
  const sameIds = parsed.tx.filter(t => state.tx.some(c => c.id === t.id)).length;
  openSheet(`${sheetHeader('استرجاع نسخة احتياطية', 'راجع الملف قبل ما نغيّر بياناتك')}
    <div class="card pad" style="margin-bottom:12px">
      ${rs9Row('عدد العمليات', pl(s.count, 'عملية', 'عمليتين', 'عمليات', 'عملية'))}
      ${rs9Row('من تاريخ', s.from)}
      ${rs9Row('إلى تاريخ', s.to)}
      ${rs9Row('إجمالي الدخل', rs9Money(s.inc))}
      ${rs9Row('إجمالي المصروف', rs9Money(s.exp))}
      ${rs9Row('عدد البنود', String(s.cats))}
      ${rs9Row('المحافظ والميزانية', s.wallets + ' محفظة · ' + s.budgets + ' ميزانية')}
      ${rs9Row('تاريخ النسخة', whenTxt)}
      <div class="row" style="justify-content:space-between;gap:10px;padding:7px 0">
        <span class="small muted">بياناتك الحالية</span><b class="small">${pl(state.tx.length, 'عملية', 'عمليتين', 'عمليات', 'عملية')}</b></div>
    </div>
    ${s.bad ? `<div class="card pad" style="margin-bottom:12px"><div class="small tone-bad">${pl(s.bad, 'عملية', 'عمليتين', 'عمليات', 'عملية')} في الملف ناقصة أو غير صالحة وهتتجاهل.</div></div>` : ''}
    ${sameIds ? `<div class="card pad" style="margin-bottom:12px"><div class="tiny muted">${pl(sameIds, 'عملية', 'عمليتين', 'عمليات', 'عملية')} موجودة عندك بالفعل — الدمج مش هيكررها.</div></div>` : ''}
    <div class="card pad" style="margin-bottom:12px">
      <div class="small" style="font-weight:700;margin-bottom:4px">إيه اللي هيحصل؟</div>
      <div class="tiny muted">«استبدال» بيمسح بياناتك الحالية ويحط اللي في الملف. «دمج» بيضيف عمليات الملف الجديدة بس ويسيب بياناتك زي ما هي. إلغاء مش بيغيّر حاجة.</div>
    </div>
    <div class="sheet-actions">
      <button class="btn ghost" data-act="rs-cancel">إلغاء</button>
      <button class="btn soft" data-act="rs-merge">دمج</button>
      <button class="btn" data-act="rs-replace" style="background:var(--danger);border-color:var(--danger)">استبدال</button>
    </div>`);
}

/* ---------- التنفيذ ---------- */
function rs9MergeKeys() {
  const keys = new Set();
  state.tx.forEach(t => {
    if (t.id) keys.add('id:' + t.id);
    keys.add('v:' + t.date + '|' + t.type + '|' + round2(Number(t.amount)) + '|' + (t.cat || '') + '|' + (t.note || ''));
  });
  return keys;
}

function rs9Apply(mode) {
  if (!RS9) { toast('مفيش ملف محدد'); return; }
  const before = state.tx.length;
  try {
    if (mode === 'replace') {
      const data = RS9.raw;
      const base = defaultState();
      state = { ...base, ...data, settings: { ...base.settings, ...(data.settings || {}) }, tx: RS9.tx };
      if (!Array.isArray(state.tx)) state.tx = RS9.tx;
    } else {
      const keys = rs9MergeKeys();
      let added = 0;
      RS9.tx.forEach(t => {
        const vk = 'v:' + t.date + '|' + t.type + '|' + round2(Number(t.amount)) + '|' + (t.cat || '') + '|' + (t.note || '');
        if (keys.has('id:' + t.id) || keys.has(vk)) return;
        if (state.tx.some(c => c.id === t.id)) t.id = 'rs' + Math.random().toString(36).slice(2, 9);
        state.tx.push(t); keys.add('id:' + t.id); keys.add(vk); added++;
      });
      const data = RS9.raw;
      if (data.budgets && typeof data.budgets === 'object') {
        state.budgets = state.budgets || {};
        Object.keys(data.budgets).forEach(k => { if (state.budgets[k] == null) state.budgets[k] = data.budgets[k]; });
      }
      if (data.monthIncome && typeof data.monthIncome === 'object') {
        state.monthIncome = state.monthIncome || {};
        Object.keys(data.monthIncome).forEach(k => { if (state.monthIncome[k] == null) state.monthIncome[k] = data.monthIncome[k]; });
      }
      if (Array.isArray(data.goals)) {
        state.goals = Array.isArray(state.goals) ? state.goals : [];
        data.goals.forEach(g => { if (g && g.id && !state.goals.some(x => x.id === g.id)) state.goals.push(g); });
      }
      if (Array.isArray(data.fixed)) {
        state.fixed = Array.isArray(state.fixed) ? state.fixed : [];
        data.fixed.forEach(f => { if (f && f.id && !state.fixed.some(x => x.id === f.id)) state.fixed.push(f); });
      }
      RS9.added = added;
    }
    if (state.settings && typeof state.settings === 'object') state.settings.lastBackupAt = Date.now();
    save(); applyTheme(); render(); closeSheet();
    const msg = mode === 'replace'
      ? 'تم الاسترجاع: ' + pl(state.tx.length, 'عملية', 'عمليتين', 'عمليات', 'عملية')
      : 'تم الدمج: +' + pl(RS9.added || 0, 'عملية', 'عمليتين', 'عمليات', 'عملية') + ' (الإجمالي ' + state.tx.length + ')';
    toast(msg);
    RS9 = null;
    return { ok: true, mode, before, after: state.tx.length };
  } catch (e) {
    console.error('extras23 restore', e);
    toast('تعذّر الاسترجاع — الملف ممكن يكون تالف');
    return { ok: false, error: String(e) };
  }
}

/* ---------- استيراد بمعاينة ---------- */
function importJSON23() {
  const input = document.createElement('input');
  input.type = 'file'; input.accept = '.json,application/json';
  input.onchange = () => {
    const file = input.files && input.files[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) { toast('الملف كبير جدًا (أكبر من ٨ ميجا)'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      let data = null;
      try { data = JSON.parse(String(reader.result)); }
      catch (e) { toast('الملف مش JSON صالح — اتأكد إنه نسخة مصاريفي'); return; }
      const parsed = rs9Validate(data);
      if (!parsed.ok) { toast(parsed.err); return; }
      rs9Preview(parsed);
    };
    reader.onerror = () => toast('تعذّر قراءة الملف');
    reader.readAsText(file);
  };
  input.click();
}

/* ---------- النسخة الاحتياطية بتحمل تاريخها ---------- */
function exportJSON23() {
  const data = { ...state, app: 'masareefy', exportedAt: new Date().toISOString(), version: 1 };
  download('masareefy-backup-' + todayStr() + '.json', JSON.stringify(data, null, 2), 'application/json');
  toast('تم إنشاء النسخة الاحتياطية');
}

/* ---------- الحفاظ على سلوك الجولة 15 (تسجيل وقت النسخة) ---------- */
importJSON = function () { importJSON23(); };
exportJSON = function () {
  exportJSON23();
  try { markBackup(); render(); } catch (e) { console.error('extras23 backup', e); }
};

/* ---------- تصدير الشهر المعروض ---------- */
function exportCSVMonth(key) {
  const k = key || month;
  const list = state.tx.filter(t => monthOf(t.date) === k).sort((a, b) => a.date.localeCompare(b.date));
  if (!list.length) { toast('مفيش عمليات في ' + monthLabel(k)); return null; }
  const head = ['التاريخ', 'النوع', 'البند', 'المبلغ', 'طريقة الدفع', 'ملاحظة'];
  const rows = list.map(t => [
    t.date,
    t.type === 'income' ? 'دخل' : 'مصروف',
    catOf(t).name,
    String(t.amount),
    METHOD[t.method] ? METHOD[t.method].name : '',
    (t.note || '').replace(/"/g, '""')
  ]);
  const csv = '\uFEFF' + [head, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\r\n');
  download('masareefy-' + k + '.csv', csv, 'text/csv;charset=utf-8');
  toast('تم تصدير ' + pl(list.length, 'عملية', 'عمليتين', 'عمليات', 'عملية') + ' — ' + monthLabel(k));
  return list.length;
}

/* ---------- صف في الإعدادات ---------- */
function decorate23() {
  if (view !== 'settings') return;
  const root = document.getElementById('view');
  if (!root) return;
  const card = root.querySelector('.card.pad');
  if (!card || card.querySelector('[data-act="export-csv-month"]')) return;
  card.insertAdjacentHTML('beforeend', `<button class="setting" data-act="export-csv-month">
    <span class="ic">${ic('file')}</span>
    <span class="tx"><span class="t1">تصدير الشهر المعروض</span><span class="t2">${esc(monthLabel(month))} بس — ملف CSV</span></span>
    <span class="arrow">←</span></button>`);
}

const _render23 = render;
render = function () {
  _render23();
  try { decorate23(); } catch (e) { console.error('extras23 render', e); }
};

/* ---------- أحداث ---------- */
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const a = el.dataset.act;
  if (a === 'rs-cancel') { RS9 = null; closeSheet(); toast('اتلغى الاسترجاع — بياناتك زي ما هي'); }
  else if (a === 'rs-replace') rs9Apply('replace');
  else if (a === 'rs-merge') rs9Apply('merge');
  else if (a === 'export-csv-month') exportCSVMonth(month);
});

window.RS9_TEST = {
  validate: rs9Validate,
  preview: rs9Preview,
  apply: rs9Apply,
  pending: () => RS9,
  mergeKeys: rs9MergeKeys
};
