/* مصاريفي — وحدات إضافية 14: إدارة السلف (تعديل، حذف، أرشيف) */
'use strict';

let loansArchiveOpen = false;

function loansSettled() {
  return loansAll().filter(l => loanRemain(l) <= 0);
}

function loansPaidTotal() {
  return round2(loansAll().reduce((a, l) => a + (Number(l.paid) || 0), 0));
}

function loanRowHTML(l) {
  const rem = loanRemain(l);
  const settled = rem <= 0;
  return `<div class="row" style="gap:10px;padding:10px 0;border-bottom:1px solid var(--line)">
      <span class="avatar" style="background:${l.dir === 'out' ? 'var(--ok)' : 'var(--danger)'}1A">${ic(l.dir === 'out' ? 'trendUp' : 'trendDown')}</span>
      <div class="grow" style="min-width:0">
        <div class="small" style="font-weight:700">${esc(l.name)}</div>
        <div class="tiny muted">${l.dir === 'out' ? 'ليه عندك' : 'عليك له'} · ${shortDate(l.date)}${l.paid > 0 ? ' · اتسدد ' + money(l.paid) : ''}</div>
      </div>
      <div style="text-align:left">
        <div class="small" style="font-weight:700;color:${settled ? 'var(--muted)' : (l.dir === 'out' ? 'var(--ok)' : 'var(--danger)')}">${settled ? 'مسددة' : money(rem)}</div>
        <div class="row" style="gap:6px;margin-top:4px;justify-content:flex-end">
          ${settled ? '' : `<button class="link tiny" data-act="loan-pay" data-id="${l.id}" style="font-weight:700">سدّد جزء</button>
          <button class="link tiny" data-act="loan-settle" data-id="${l.id}" style="color:var(--muted);font-weight:700">خلصت</button>`}
          <button class="link tiny" data-act="loan-edit" data-id="${l.id}" style="color:var(--muted);font-weight:700">تعديل</button>
          <button class="link tiny" data-act="loan-del" data-id="${l.id}" style="color:var(--danger);font-weight:700">حذف</button>
        </div>
      </div>
    </div>`;
}

function loansSheet() {
  const open = loansOpen().sort((a, b) => loanRemain(b) - loanRemain(a));
  const settled = loansSettled().sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const t = loansTotals();
  const paidTotal = loansPaidTotal();
  openSheet(`${sheetHeader('سلف وقروض', 'الفلوس اللي ليك واللي عليك')}
    <div class="card pad" style="margin-bottom:12px">
      <div class="row" style="justify-content:space-between;padding:4px 0">
        <span class="small muted">لك عند الناس</span><b class="small tone-good">${money(t.lent)}</b></div>
      <div class="row" style="justify-content:space-between;padding:4px 0">
        <span class="small muted">عليك للناس</span><b class="small tone-bad">${money(t.borrowed)}</b></div>
      <div class="row" style="justify-content:space-between;padding:8px 0 2px;border-top:1px solid var(--line);margin-top:6px">
        <span class="small" style="font-weight:700">الصافي</span>
        <b style="font-size:18px" class="${t.net >= 0 ? 'tone-good' : 'tone-bad'}">${money(Math.abs(t.net))} ${t.net >= 0 ? 'لك' : 'عليك'}</b></div>
      ${paidTotal > 0 ? `<div class="row" style="justify-content:space-between;padding:6px 0 0">
        <span class="tiny muted">إجمالي اللي اتسدد</span><b class="tiny muted">${money(paidTotal)}</b></div>` : ''}
    </div>
    ${open.length ? `<div class="card pad" style="margin-bottom:12px">${open.map(loanRowHTML).join('')}</div>` : `<div class="card pad" style="margin-bottom:12px"><div class="empty" style="padding:10px 4px">
        <div class="art">${ic('debts', 'xl')}</div><h3>مفيش سلف مفتوحة</h3>
        <p>سجّل أي فلوس سلفتها لحد أو استلفتها، وتابع السداد هنا. السلف مش بتتحسب مصاريف.</p>
      </div></div>`}
    ${settled.length ? `<div class="card pad" style="margin-bottom:12px">
      <button class="row" data-act="loans-archive" style="width:100%;background:none;border:0;padding:2px 0;justify-content:space-between;align-items:center;gap:8px;cursor:pointer">
        <span class="small" style="font-weight:700">سلف مسددة (${settled.length})</span>
        <span class="tiny muted">${loansArchiveOpen ? 'إخفاء ▲' : 'إظهار ▼'}</span>
      </button>
      ${loansArchiveOpen ? `<div style="margin-top:6px">${settled.map(loanRowHTML).join('')}</div>` : ''}
    </div>` : ''}
    <button class="btn" style="width:100%" data-act="loan-new">${ic('plus')} سلفة جديدة</button>`);
}

function loanEditSheet(id) {
  const l = loansAll().find(x => x.id === id);
  if (!l) { toast('السلفة مش موجودة'); return; }
  openSheet(`${sheetHeader('تعديل السلفة', esc(l.name))}
    <div class="field"><label for="leName">الاسم</label>
      <input id="leName" data-autofocus class="input" maxlength="40" value="${esc(l.name)}"></div>
    <div class="field"><label for="leDir">النوع</label>
      <select id="leDir" class="input">
        <option value="out" ${l.dir === 'out' ? 'selected' : ''}>سلفته — ليا عنده</option>
        <option value="in" ${l.dir === 'in' ? 'selected' : ''}>استلفت — عليا له</option>
      </select></div>
    <div class="row-2">
      <div class="field"><label for="leAmount">المبلغ</label>
        <input id="leAmount" class="input" type="text" inputmode="decimal" value="${l.amount}"></div>
      <div class="field"><label for="leDate">التاريخ</label>
        <input id="leDate" class="input" type="date" value="${l.date}"></div>
    </div>
    <div class="field"><label for="leNote">ملاحظة (اختياري)</label>
      <input id="leNote" class="input" maxlength="80" value="${esc(l.note || '')}"></div>
    <div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">إلغاء</button><button class="btn" data-act="loan-edit-save" data-id="${l.id}">حفظ التعديل</button></div>`);
}

function loanEditSave(id) {
  const l = loansCfg().find(x => x.id === id);
  if (!l) return;
  const name = (document.getElementById('leName').value || '').trim();
  const dir = document.getElementById('leDir').value === 'in' ? 'in' : 'out';
  const amount = round2(parseFloat(String(document.getElementById('leAmount').value || '').replace(',', '.')));
  const date = document.getElementById('leDate').value || l.date;
  const note = (document.getElementById('leNote').value || '').trim();
  if (!name) { toast('اكتب الاسم'); return; }
  if (!isFinite(amount) || amount <= 0) { toast('اكتب مبلغ صحيح'); return; }
  if (amount > 100000000) { toast('المبلغ كبير جدًا'); return; }
  if ((Number(l.paid) || 0) > amount) { toast('المبلغ أقل من اللي اتسدد بالفعل (' + money(l.paid) + ')'); return; }
  l.name = name; l.dir = dir; l.amount = amount; l.date = date; l.note = note;
  save(); render(); loansSheet();
  toast('تم تعديل السلفة');
}

function loanDeleteAsk(id) {
  const l = loansAll().find(x => x.id === id);
  if (!l) return;
  openSheet(`${sheetHeader('حذف السلفة', esc(l.name))}
    <div class="card pad" style="margin-bottom:12px">
      <div class="row" style="justify-content:space-between"><span class="small muted">المبلغ</span><b class="small">${money(l.amount)}</b></div>
      <div class="row" style="justify-content:space-between;padding-top:6px"><span class="small muted">اتسدد</span><b class="small">${money(l.paid)}</b></div>
      <div class="tiny muted" style="margin-top:8px">الحذف نهائي ومش بيرجع في العمليات — السلف مش جزء من مصاريفك.</div>
    </div>
    <div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">إلغاء</button>
      <button class="btn" data-act="loan-del-yes" data-id="${l.id}" style="background:var(--danger);border-color:var(--danger)">احذف</button></div>`);
}

function loanDelete(id) {
  const i = loansCfg().findIndex(x => x.id === id);
  if (i < 0) return;
  loansCfg().splice(i, 1);
  save(); render(); loansSheet();
  toast('اتحذفت السلفة');
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const a = el.dataset.act;
  if (a === 'loans-archive') { loansArchiveOpen = !loansArchiveOpen; loansSheet(); }
  else if (a === 'loan-edit') loanEditSheet(el.dataset.id);
  else if (a === 'loan-edit-save') loanEditSave(el.dataset.id);
  else if (a === 'loan-del') loanDeleteAsk(el.dataset.id);
  else if (a === 'loan-del-yes') loanDelete(el.dataset.id);
});

window.LOANS2_TEST = { settled: loansSettled, paidTotal: loansPaidTotal, sheet: loansSheet, edit: loanEditSave, del: loanDelete, archiveOpen: () => loansArchiveOpen };
