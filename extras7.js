/* مصاريفي — وحدات إضافية 7: مصاريف قادمة (مخططة) */
'use strict';

function upList() {
  if (!Array.isArray(state.upcoming)) state.upcoming = [];
  return state.upcoming;
}

function upSorted() {
  return upList().slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
}

function upMonthTotal() {
  return upSorted().filter(p => monthOf(p.date) === monthKey()).reduce((a, p) => a + (Number(p.amount) || 0), 0);
}

function upIsLate(p) { return String(p.date) < todayStr(); }

function upCardHTML() {
  const list = upSorted();
  if (!list.length) return '';
  const next = list.slice(0, 3);
  const total = upMonthTotal();
  return `<button class="card pad" data-act="open-upcoming" style="display:block;width:100%;text-align:right;margin-bottom:12px;cursor:pointer">
    <div class="row" style="gap:10px;align-items:flex-start">
      <span style="color:var(--brand)">${ic('calendar')}</span>
      <div class="grow">
        <b class="small">القادم</b>
        <div class="tiny muted" style="margin-top:3px">${list.length} مصروف مخطط${total > 0 ? ' · ' + money(total) + ' الشهر ده' : ''}</div>
      </div>
      <span class="tiny" style="color:var(--brand);font-weight:700">الكل ←</span>
    </div>
    <div style="margin-top:10px">
      ${next.map(p => `<div class="row" style="gap:8px;justify-content:space-between;padding:5px 0;border-top:1px solid var(--line)">
        <span class="tiny">${esc(p.title)}</span>
        <span class="tiny ${upIsLate(p) ? 'tone-bad' : 'muted'}">${shortDate(p.date)} · ${num(p.amount)}</span>
      </div>`).join('')}
    </div>
  </button>`;
}

function openUpcomingSheet() {
  const list = upSorted();
  const total = upMonthTotal();
  openSheet(`${sheetHeader('القادم', 'مصاريف مخطط لها')}
    <div class="card pad" style="margin-bottom:12px">
      <div class="row" style="justify-content:space-between;align-items:center">
        <span class="small muted">مخطط للشهر ده</span>
        <b style="font-size:20px">${money(total)}</b>
      </div>
      <div class="tiny muted" style="margin-top:4px">${list.length ? pl(list.length, 'بند مخطط', 'بندين مخططين', 'بنود مخططة', 'بند مخطط') + ' — سجّلها بضغطة لما تدفعها' : 'مفيش حاجة مخططة'}</div>
    </div>
    ${list.length ? `<div class="card pad" style="margin-bottom:12px">
      ${list.map(p => `<div class="row" style="gap:10px;padding:8px 0;border-bottom:1px solid var(--line)">
        <span class="avatar" style="background:${(CAT[p.cat] || CAT.other).color}1A">${ic((CAT[p.cat] || CAT.other).icon)}</span>
        <div class="grow" style="min-width:0">
          <div class="small" style="font-weight:700">${esc(p.title)}</div>
          <div class="tiny ${upIsLate(p) ? 'tone-bad' : 'muted'}">${shortDate(p.date)}${upIsLate(p) ? ' · متأخر' : ''} · ${num(p.amount)} ج.م</div>
        </div>
        <button class="btn sm" data-act="up-pay" data-id="${p.id}">سجّلها</button>
        <button class="link tiny" data-act="up-del" data-id="${p.id}" style="color:var(--danger);font-weight:700">حذف</button>
      </div>`).join('')}
    </div>` : `<div class="card pad" style="margin-bottom:12px"><div class="empty" style="padding:10px 4px">
      <div class="art">${ic('calendar','xl')}</div><h3>خطط لمصاريفك الجاية</h3>
      <p>اكتب المصروف اللي جاي (إيجار، صيانة، هدية) ومبلغه، وسجّله بضغطة لما تدفعه.</p>
    </div></div>`}
    <button class="btn" style="width:100%" data-act="up-new">${ic('plus')} مصروف مخطط جديد</button>`);
}

function openUpForm() {
  openSheet(`${sheetHeader('مصروف مخطط', 'اكتب اللي جاي وسجّله لما تدفعه')}
    <div class="field"><label for="upTitle">الاسم</label>
      <input id="upTitle" data-autofocus class="input" maxlength="40" placeholder="مثال: صيانة التكييف"></div>
    <div class="row-2">
      <div class="field"><label for="upAmount">المبلغ</label>
        <input id="upAmount" class="input" type="text" inputmode="decimal" placeholder="0"></div>
      <div class="field"><label for="upDate">التاريخ</label>
        <input id="upDate" class="input" type="date" value="${todayStr()}"></div>
    </div>
    <div class="field"><label for="upCat">البند</label>
      <select id="upCat" class="input">
        ${EXPENSE_CATS.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
      </select></div>
    <div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">إلغاء</button><button class="btn" data-act="up-save">حفظ</button></div>`);
}

function upSave() {
  const title = (document.getElementById('upTitle').value || '').trim();
  const amount = round2(parseFloat(String(document.getElementById('upAmount').value || '').replace(',', '.')));
  const date = document.getElementById('upDate').value || '';
  const cat = document.getElementById('upCat').value || 'other';
  if (!title) { toast('اكتب اسم المصروف'); return; }
  if (!amount || amount <= 0) { toast('اكتب مبلغ صحيح'); return; }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { toast('اختار تاريخ صحيح'); return; }
  upList().push({ id: 'u' + uid(), title: title.slice(0, 40), amount, date, cat, createdAt: Date.now() });
  save(); closeSheet(); render(); toast('تمت الإضافة للقادم');
  openUpcomingSheet();
}

function upPay(id) {
  const p = upList().find(x => x.id === id);
  if (!p) return;
  state.tx.push({ id: uid(), type: 'expense', amount: Number(p.amount) || 0, cat: p.cat, date: p.date, note: p.title, method: 'cash', createdAt: Date.now() });
  state.upcoming = upList().filter(x => x.id !== id);
  save(); render();
  toast('تم تسجيل ' + p.title);
  openUpcomingSheet();
}

function upDel(id) {
  if (!confirm('تحذف المصروف المخطط ده؟')) return;
  state.upcoming = upList().filter(x => x.id !== id);
  save(); render();
  openUpcomingSheet();
  toast('تم الحذف');
}

const _renderCore21 = render;
render = function () {
  _renderCore21();
  try {
    if (view !== 'home') return;
    const root = document.getElementById('view');
    if (!root) return;
    if (root.querySelector('[data-act="open-upcoming"]')) return;
    const html = upCardHTML();
    if (!html) return;
    const daily = root.querySelector('.daily-card');
    const anchor = (daily && daily.closest('.section')) || root.querySelector('.section');
    if (anchor) anchor.insertAdjacentHTML('beforebegin', html);
  } catch (e) { console.error('extras21', e); }
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  switch (el.dataset.act) {
    case 'open-upcoming': openUpcomingSheet(); break;
    case 'up-new': openUpForm(); break;
    case 'up-save': upSave(); break;
    case 'up-pay': upPay(el.dataset.id); break;
    case 'up-del': upDel(el.dataset.id); break;
    default: return;
  }
});
