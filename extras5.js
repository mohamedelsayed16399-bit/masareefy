/* مصاريفي — وحدات إضافية 5: مساحة التخزين */
'use strict';

const ST_BUDGET = 5 * 1024 * 1024;

function stBytes(str) {
  try { return new Blob([str]).size; } catch (e) { return str.length; }
}

function stUsedBytes() {
  try { return stBytes(JSON.stringify(state)); } catch (e) { return 0; }
}

function stSizeLabel(bytes) {
  const b = Number(bytes) || 0;
  if (b >= 1024 * 1024) return (b / (1024 * 1024)).toFixed(1) + ' ميجا';
  if (b >= 1024) return Math.round(b / 1024) + ' كيلو';
  return Math.round(b) + ' بايت';
}

function stPhotoStats() {
  const withPhoto = state.tx.filter(t => t.receipt);
  let bytes = 0, biggest = 0;
  withPhoto.forEach(t => {
    const b = stBytes(String(t.receipt));
    bytes += b;
    if (b > biggest) biggest = b;
  });
  return { count: withPhoto.length, bytes, biggest };
}

function stOldPhotoCount(days) {
  const cutoff = Date.now() - days * 86400000;
  return state.tx.filter(t => {
    if (!t.receipt) return false;
    const ts = Number(t.createdAt) || (Date.parse(t.date) || 0);
    return ts < cutoff;
  }).length;
}

function openStorageSheet() {
  const used = stUsedBytes();
  const pctUsed = Math.min(100, Math.round((used / ST_BUDGET) * 100));
  const ph = stPhotoStats();
  const oldCount = stOldPhotoCount(90);
  const tone = pctUsed >= 85 ? 'tone-bad' : (pctUsed >= 60 ? '' : 'tone-good');
  openSheet(`${sheetHeader('مساحة التخزين', 'كل حاجة محفوظة على جهازك')}
    <div class="card pad" style="margin-bottom:12px">
      <div class="row" style="justify-content:space-between;align-items:flex-end">
        <span class="small muted">المستخدم من مساحة المتصفح</span>
        <b style="font-size:22px">${stSizeLabel(used)}</b>
      </div>
      <div class="progress" style="margin-top:8px"><i class="${pctUsed >= 85 ? 'over' : (pctUsed >= 60 ? 'warn' : '')}" style="width:${Math.max(2, pctUsed)}%"></i></div>
      <div class="row" style="justify-content:space-between;margin-top:8px">
        <span class="tiny muted">${pctUsed}٪ من ${stSizeLabel(ST_BUDGET)} تقريبًا</span>
        <span class="tiny ${tone}">${pctUsed >= 85 ? 'قرّبت تخلص — امسح صور قديمة' : 'المساحة مريحة'}</span>
      </div>
    </div>
    <div class="card pad" style="margin-bottom:12px">
      <div class="row" style="gap:10px;padding:7px 0;border-bottom:1px solid var(--line)">
        <span class="small grow">العمليات</span><b class="small">${state.tx.length}</b>
      </div>
      <div class="row" style="gap:10px;padding:7px 0;border-bottom:1px solid var(--line)">
        <span class="small grow">عمليات معاها صورة</span><b class="small">${ph.count}</b>
      </div>
      <div class="row" style="gap:10px;padding:7px 0;border-bottom:1px solid var(--line)">
        <span class="small grow">حجم الصور</span><b class="small">${stSizeLabel(ph.bytes)}</b>
      </div>
      <div class="row" style="gap:10px;padding:7px 0">
        <span class="small grow">أكبر صورة</span><b class="small">${ph.biggest ? stSizeLabel(ph.biggest) : '—'}</b>
      </div>
    </div>
    ${ph.count ? `<div class="card pad" style="margin-bottom:12px">
      <div class="row" style="gap:10px;align-items:flex-start">
        <span style="color:var(--brand)">${ic('trash')}</span>
        <div class="grow"><b class="small">تنضيف الصور</b>
          <div class="tiny muted" style="margin-top:3px">الصور هي أكتر حاجة بتاخد مساحة. العمليات نفسها مش هتتمسح — بس الصورة.</div></div>
      </div>
      <div class="row" style="gap:8px;margin-top:10px">
        <button class="btn soft grow" data-act="st-clean-old" ${oldCount ? '' : 'disabled'}>امسح صور أقدم من ٣ شهور${oldCount ? ' (' + oldCount + ')' : ''}</button>
      </div>
      <div class="row" style="gap:8px;margin-top:8px">
        <button class="btn ghost grow" data-act="st-clean-all" style="color:var(--danger)">امسح كل الصور (${ph.count})</button>
      </div>
    </div>` : `<div class="tiny muted" style="text-align:center">مفيش صور محفوظة — المساحة كلها للعمليات والبيانات.</div>`}
    <div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">إغلاق</button></div>`);
}

function stClean(which) {
  const ph = stPhotoStats();
  if (!ph.count) { toast('مفيش صور تتمسح'); return; }
  let list;
  if (which === 'old') {
    const cutoff = Date.now() - 90 * 86400000;
    list = state.tx.filter(t => t.receipt && (Number(t.createdAt) || Date.parse(t.date) || 0) < cutoff);
  } else {
    list = state.tx.filter(t => t.receipt);
  }
  if (!list.length) { toast('مفيش صور أقدم من ٣ شهور'); return; }
  let freed = 0;
  list.forEach(t => { freed += stBytes(String(t.receipt)); });
  const msg = 'هيتم مسح ' + list.length + ' صورة (' + stSizeLabel(freed) + '). العمليات هتفضل زي ما هي. نكمل؟';
  if (!confirm(msg)) return;
  list.forEach(t => { delete t.receipt; });
  save(); render();
  openStorageSheet();
  toast('تم مسح ' + list.length + ' صورة وتحرير ' + stSizeLabel(freed));
}

const _renderCore19 = render;
render = function () {
  _renderCore19();
  try {
    if (view !== 'settings') return;
    const root = document.getElementById('view');
    if (!root) return;
    const card = root.querySelector('.card.pad');
    if (!card || card.querySelector('[data-act="open-storage"]')) return;
    const used = stUsedBytes();
    card.insertAdjacentHTML('beforeend', `<button class="setting" data-act="open-storage"><span class="ic">${ic('file')}</span><span class="tx"><span class="t1">مساحة التخزين</span><span class="t2">${stSizeLabel(used)} مستخدمة على جهازك</span></span><span class="arrow">←</span></button>`);
  } catch (e) { console.error('extras19', e); }
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  switch (el.dataset.act) {
    case 'open-storage': openStorageSheet(); break;
    case 'st-clean-old': stClean('old'); break;
    case 'st-clean-all': stClean('all'); break;
    default: return;
  }
});
