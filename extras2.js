/* مصاريفي — وحدات إضافية 2: بنود مخصصة */
'use strict';

const CC_PALETTE = ['#14B8A6','#F97316','#3B82F6','#8B5CF6','#0EA5E9','#EF4444','#EC4899','#A855F7','#F59E0B','#22C55E','#64748B','#DB2777'];
const CC_ICONS = ['leaf','phone','calc','wallet','target','receipt','chart','bank','sparkles','gift','other','education','health','fun','clothes','shopping','rent','bills','transport','food'];
const CC_MAX = 12;

function customCats() {
  if (!Array.isArray(state.customCats)) state.customCats = [];
  return state.customCats;
}

function registerCustomCats() {
  const list = customCats();
  list.forEach((c, i) => {
    if (!c || !c.id || !c.name) return;
    const def = {
      id: c.id,
      name: String(c.name).slice(0, 24),
      icon: ICONS[c.icon] ? c.icon : 'leaf',
      color: c.color || CC_PALETTE[i % CC_PALETTE.length],
      custom: true
    };
    CAT[c.id] = def;
    if (!EXPENSE_CATS.some(x => x.id === c.id)) {
      const otherIdx = EXPENSE_CATS.findIndex(x => x.id === 'other');
      if (otherIdx >= 0) EXPENSE_CATS.splice(otherIdx, 0, def);
      else EXPENSE_CATS.push(def);
    }
  });
}

function ccAvatar(icon, color, size) {
  const s = size || 38;
  return `<span style="width:${s}px;height:${s}px;border-radius:${Math.round(s / 3)}px;display:grid;place-items:center;flex:none;background:${color}1A;color:${color}">${ic(icon)}</span>`;
}

function ccUsedCount(id) {
  return state.tx.filter(t => t.cat === id).length;
}

let ccForm = { icon: 'leaf', color: CC_PALETTE[0], name: '' };

function openCatsSheet() {
  const list = customCats();
  openSheet(`${sheetHeader('بنودي', 'بنود على مقاسك')}
    <div class="card pad" style="margin-bottom:12px">
      <div class="row" style="gap:10px;align-items:flex-start">
        <span style="color:var(--brand)">${ic('sparkles')}</span>
        <div class="grow"><b class="small">${pl(list.length, 'بند مخصص', 'بندين مخصصين', 'بنود مخصصة', 'بند مخصص')}</b>
          <div class="tiny muted" style="margin-top:3px">البنود المخصصة بتظهر في الإضافة والميزانية والتقارير زي الأساسية بالظبط.</div></div>
      </div>
    </div>
    <div class="card pad" style="margin-bottom:12px">
      ${EXPENSE_CATS.filter(c => c.custom).concat(EXPENSE_CATS.filter(c => !c.custom)).map(c => {
        const used = ccUsedCount(c.id);
        return `<div class="row" style="gap:10px;padding:8px 0;border-bottom:1px solid var(--line)">
          ${ccAvatar(c.icon, c.color)}
          <div class="grow"><div class="small" style="font-weight:700">${esc(c.name)}</div>
            <div class="tiny muted">${used ? pl(used, 'عملية', 'عمليتين', 'عمليات', 'عملية') : 'لسه مفيش عمليات'}</div></div>
          ${c.custom
            ? `<button class="link tiny" style="color:var(--danger);font-weight:700" data-act="del-cat" data-id="${c.id}">حذف</button>`
            : `<span class="tiny muted">أساسي</span>`}
        </div>`;
      }).join('')}
    </div>
    ${list.length >= CC_MAX
      ? `<div class="tiny muted" style="text-align:center">وصلت للحد الأقصى (${CC_MAX} بند مخصص)</div>`
      : `<button class="btn" style="width:100%" data-act="new-cat">${ic('plus')} بند جديد</button>`}`);
}

function openCatForm() {
  const f = ccForm;
  openSheet(`${sheetHeader('بند جديد', 'اسم وأيقونة ولون')}
    <div class="field"><label for="ccName">اسم البند</label>
      <input id="ccName" data-autofocus class="input" maxlength="24" value="${esc(f.name)}" placeholder="مثال: مدرسة الولاد"></div>
    <div class="field"><label>الأيقونة</label>
      <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px">
        ${CC_ICONS.map(k => `<button class="icon-btn" data-act="cc-icon" data-v="${k}" aria-label="أيقونة" aria-pressed="${f.icon === k}"
          style="width:100%;height:44px;${f.icon === k ? 'border-color:var(--brand);background:var(--brand-soft);color:var(--brand)' : 'background:var(--bg-2);color:var(--ink);border-color:var(--line)'}">${ic(k)}</button>`).join('')}
      </div>
    </div>
    <div class="field"><label>اللون</label>
      <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:8px">
        ${CC_PALETTE.map(col => `<button data-act="cc-color" data-v="${col}" aria-label="لون" aria-pressed="${f.color === col}"
          style="width:100%;aspect-ratio:1;border-radius:12px;border:3px solid ${f.color === col ? 'var(--ink)' : 'transparent'};background:${col}"></button>`).join('')}
      </div>
    </div>
    <div class="card pad" style="margin:4px 0 14px;background:var(--bg-2);border-color:transparent">
      <div class="row" style="gap:10px">
        ${ccAvatar(f.icon, f.color)}
        <div class="grow"><b class="small">${esc(f.name || 'بندك الجديد')}</b>
          <div class="tiny muted">كده هيبان في القوايم</div></div>
      </div>
    </div>
    <div class="sheet-actions"><button class="btn ghost" data-act="back-cats">رجوع</button><button class="btn" data-act="save-cat">أضف البند</button></div>`);
}

function ccSyncFormName() {
  const el = document.getElementById('ccName');
  if (el) ccForm.name = el.value || '';
}

function saveCustomCat() {
  ccSyncFormName();
  const name = String(ccForm.name || '').trim();
  if (name.length < 2) { toast('اكتب اسم للبند'); return; }
  const list = customCats();
  if (list.length >= CC_MAX) { toast('وصلت للحد الأقصى'); return; }
  if (EXPENSE_CATS.some(c => c.name === name)) { toast('فيه بند بنفس الاسم'); return; }
  list.push({ id: 'c' + uid(), name: name.slice(0, 24), icon: ccForm.icon, color: ccForm.color, createdAt: Date.now() });
  registerCustomCats();
  save(); render();
  ccForm = { icon: 'leaf', color: CC_PALETTE[0], name: '' };
  openCatsSheet();
  toast('تم إضافة البند');
}

function deleteCustomCat(id) {
  const c = CAT[id];
  if (!c || !c.custom) return;
  const used = ccUsedCount(id);
  const msg = used
    ? 'البند ده مستخدم في ' + pl(used, 'عملية', 'عمليتين', 'عمليات', 'عملية') + '. لو حذفته هتتحول لـ«أخرى». نكمل؟'
    : 'تحذف البند ده؟';
  if (!confirm(msg)) return;
  state.tx.forEach(t => { if (t.cat === id) t.cat = 'other'; });
  state.customCats = customCats().filter(x => x.id !== id);
  delete state.budgets[id];
  delete CAT[id];
  const idx = EXPENSE_CATS.findIndex(x => x.id === id);
  if (idx >= 0) EXPENSE_CATS.splice(idx, 1);
  save(); render();
  openCatsSheet();
  toast(used ? 'تم الحذف ونقل العمليات لأخرى' : 'تم حذف البند');
}

const _renderCore16 = render;
render = function () {
  _renderCore16();
  try {
    if (view !== 'settings') return;
    const root = document.getElementById('view');
    if (!root) return;
    const card = root.querySelector('.card.pad');
    if (!card || card.querySelector('[data-act="open-cats"]')) return;
    const n = customCats().length;
    card.insertAdjacentHTML('beforeend', `<button class="setting" data-act="open-cats"><span class="ic">${ic('sparkles')}</span><span class="tx"><span class="t1">بنودي</span><span class="t2">${n ? pl(n, 'بند مخصص', 'بندين مخصصين', 'بنود مخصصة', 'بند مخصص') + ' — زود أو احذف' : 'زود بند خاص بيك زي «مدرسة» أو «حيوانات»'}</span></span><span class="arrow">←</span></button>`);
  } catch (e) { console.error('extras16', e); }
};

const _importJSON16 = importJSON;
importJSON = function () {
  _importJSON16();
  registerCustomCats();
  render();
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  switch (el.dataset.act) {
    case 'open-cats': openCatsSheet(); break;
    case 'new-cat': ccForm = { icon: 'leaf', color: CC_PALETTE[0], name: '' }; openCatForm(); break;
    case 'back-cats': ccSyncFormName(); openCatsSheet(); break;
    case 'cc-icon': ccSyncFormName(); ccForm.icon = el.dataset.v; openCatForm(); break;
    case 'cc-color': ccSyncFormName(); ccForm.color = el.dataset.v; openCatForm(); break;
    case 'save-cat': saveCustomCat(); break;
    case 'del-cat': deleteCustomCat(el.dataset.id); break;
    default: return;
  }
});

registerCustomCats();
try { if (typeof appBooted === 'undefined' || appBooted) render(); } catch (e) { console.error('extras16 boot', e); }
