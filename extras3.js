/* مصاريفي — وحدات إضافية 3: صورة الفاتورة */
'use strict';

const RCPT_MAX_PX = 640;
const RCPT_QUALITY = 0.6;
const RCPT_BUDGET = 4200000;

function rcptUsedChars() {
  try { return JSON.stringify(state).length; } catch (e) { return 0; }
}

function rcptCompress(file) {
  return new Promise((resolve, reject) => {
    if (!file || !/^image\//.test(file.type || '')) { reject(new Error('not image')); return; }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('read failed'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('decode failed'));
      img.onload = () => {
        try {
          const scale = Math.min(1, RCPT_MAX_PX / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const cv = document.createElement('canvas');
          cv.width = w; cv.height = h;
          const cx = cv.getContext('2d');
          cx.fillStyle = '#fff';
          cx.fillRect(0, 0, w, h);
          cx.drawImage(img, 0, 0, w, h);
          resolve(cv.toDataURL('image/jpeg', RCPT_QUALITY));
        } catch (e) { reject(e); }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function rcptFieldHTML() {
  const has = !!(sheetForm && sheetForm.receipt);
  return `<div class="field" id="rcptField">
    <label>صورة الفاتورة <span class="tiny muted">(اختياري)</span></label>
    <div id="rcptBox" class="row" style="gap:10px;align-items:center">
      ${has
        ? `<button data-act="rcpt-view" aria-label="عرض الصورة" style="border:0;background:transparent;padding:0;cursor:pointer">
             <img src="${sheetForm.receipt}" alt="صورة الفاتورة" style="width:66px;height:66px;object-fit:cover;border-radius:14px;border:1px solid var(--line)">
           </button>
           <div class="grow tiny muted" style="min-width:0">محفوظة مع العملية</div>
           <button class="link tiny" data-act="rcpt-del" style="color:var(--danger);font-weight:700">مسح</button>`
        : `<button class="btn soft" data-act="rcpt-add">${ic('receipt')} أضف صورة للفاتورة</button>
           <span class="tiny muted">بتتصغّر تلقائيًا وبتتحفظ على جهازك</span>`}
    </div>
    <input id="rcptInput" type="file" accept="image/*" hidden>
  </div>`;
}

function attachReceiptUI() {
  const body = document.getElementById('sheetBody');
  if (!body || !sheetForm) return;
  if (!document.getElementById('fNote')) return;
  const old = document.getElementById('rcptField');
  if (old) old.remove();
  const actions = body.querySelector('.sheet-actions');
  if (!actions) return;
  actions.insertAdjacentHTML('beforebegin', rcptFieldHTML());
  const input = document.getElementById('rcptInput');
  if (input) {
    input.addEventListener('change', async () => {
      const file = input.files && input.files[0];
      if (!file) return;
      try {
        const dataUrl = await rcptCompress(file);
        if (rcptUsedChars() + dataUrl.length > RCPT_BUDGET) {
          toast('المساحة على الجهاز قربت تخلص — امسح صورة قديمة الأول');
          return;
        }
        sheetForm.receipt = dataUrl;
        attachReceiptUI();
        toast('تم إضافة الصورة — متنساش تحفظ');
      } catch (e) {
        toast('مش عارف أقرأ الصورة دي — جرّب صورة تانية');
      }
    });
  }
}

function openReceiptViewer(src) {
  openSheet(`${sheetHeader('صورة الفاتورة', '')}
    <img src="${src}" alt="صورة الفاتورة" style="width:100%;border-radius:16px;border:1px solid var(--line);background:#fff">
    <div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">إغلاق</button></div>`);
}

const _openTxSheet17 = openTxSheet;
openTxSheet = function (tx, presetDate) {
  _openTxSheet17(tx, presetDate);
  if (sheetForm) sheetForm.receipt = tx ? (tx.receipt || '') : '';
  attachReceiptUI();
};

const _renderTxSheet17 = renderTxSheet;
renderTxSheet = function () {
  const keep = sheetForm ? sheetForm.receipt : '';
  _renderTxSheet17();
  if (sheetForm && keep) sheetForm.receipt = keep;
  attachReceiptUI();
};

const _saveTx17 = saveTxFromSheet;
saveTxFromSheet = function () {
  const f = sheetForm;
  const editing = !!(f && f.editing);
  const id = f && f.id;
  const receipt = f ? (f.receipt || '') : '';
  const before = state.tx.length;
  _saveTx17();
  const sheetClosed = document.getElementById('sheet') && document.getElementById('sheet').hidden;
  if (!sheetClosed) return;
  let target = null;
  if (editing) target = state.tx.find(t => t.id === id);
  else if (state.tx.length > before) target = state.tx[state.tx.length - 1];
  if (!target) return;
  if (receipt) target.receipt = receipt;
  else if (target.receipt) delete target.receipt;
  save();
  if (receipt) render();
};

function markReceiptRows() {
  const withRcpt = state.tx.filter(t => t.receipt).map(t => t.id);
  if (!withRcpt.length) return;
  const set = new Set(withRcpt);
  document.querySelectorAll('.tx-list .tx[data-id]').forEach(el => {
    if (!set.has(el.dataset.id) || el.querySelector('.rcpt-badge')) return;
    const amt = el.querySelector('.amt');
    if (!amt) return;
    amt.insertAdjacentHTML('beforebegin', `<span class="rcpt-badge" style="display:inline-flex;opacity:.55;margin-inline-end:6px" aria-label="معاها صورة">${ic('receipt')}</span>`);
  });
}

const _renderCore17 = render;
render = function () {
  _renderCore17();
  try { markReceiptRows(); } catch (e) { console.error('extras17', e); }
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  switch (el.dataset.act) {
    case 'rcpt-add': { const i = document.getElementById('rcptInput'); if (i) i.click(); break; }
    case 'rcpt-del': if (sheetForm) sheetForm.receipt = ''; attachReceiptUI(); break;
    case 'rcpt-view': if (sheetForm && sheetForm.receipt) openReceiptViewer(sheetForm.receipt); break;
    default: return;
  }
});

try { markReceiptRows(); } catch (e) {}
