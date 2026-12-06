/* مصاريفي — وحدات إضافية 8: سهولة الوصول وحجم الخط */
'use strict';

const FS_STEPS = [
  { id: 'md', name: 'عادي', zoom: 1 },
  { id: 'lg', name: 'كبير', zoom: 1.08 },
  { id: 'xl', name: 'أكبر', zoom: 1.16 }
];

function fsCurrent() {
  const id = (state.settings && state.settings.fontScale) || 'md';
  return FS_STEPS.find(s => s.id === id) || FS_STEPS[0];
}

function applyFontScale() {
  const s = fsCurrent();
  try {
    document.documentElement.style.zoom = s.zoom === 1 ? '' : String(s.zoom);
    document.documentElement.setAttribute('data-fs', s.id);
  } catch (e) { console.error('extras22', e); }
}

const _applyTheme22 = applyTheme;
applyTheme = function () {
  _applyTheme22();
  applyFontScale();
};

const _renderCore22 = render;
render = function () {
  _renderCore22();
  try {
    labelIconButtons();
    decorateSettings22();
  } catch (e) { console.error('extras22 render', e); }
};

function labelIconButtons() {
  const root = document.getElementById('view');
  if (!root) return;
  root.querySelectorAll('button').forEach(b => {
    if (b.getAttribute('aria-label') || (b.innerText || '').trim()) return;
    if (!b.querySelector('svg')) return;
    const act = b.dataset.act || '';
    const map = {
      'prev-month': 'الشهر السابق', 'next-month': 'الشهر التالي', 'go-home': 'رجوع',
      'open-settings': 'الإعدادات', 'open-wallets': 'المحافظ', 'add': 'إضافة عملية',
      'open-upcoming': 'المصاريف القادمة', 'open-storage': 'مساحة التخزين', 'open-cats': 'البنود'
    };
    b.setAttribute('aria-label', map[act] || (b.dataset.view ? 'تبويب ' + b.dataset.view : 'زر'));
  });
}

function decorateSettings22() {
  if (view !== 'settings') return;
  const root = document.getElementById('view');
  if (!root) return;
  const card = root.querySelector('.card.pad');
  if (!card || card.querySelector('[data-act="set-fs"]')) return;
  const cur = fsCurrent().id;
  card.insertAdjacentHTML('beforeend', `<div class="setting" style="display:block;padding-bottom:6px">
    <div class="row" style="gap:12px;margin-bottom:10px">
      <span class="ic">${ic('edit')}</span>
      <span class="tx"><span class="t1">حجم الخط</span><span class="t2">كبّر الكلام لو بتقرا من بعيد</span></span>
    </div>
    <div class="seg" style="margin:0">
      ${FS_STEPS.map(s => `<button data-act="set-fs" data-v="${s.id}" aria-pressed="${cur === s.id}">${s.name}</button>`).join('')}
    </div>
  </div>`);
}

function fsSet(id) {
  state.settings.fontScale = id;
  save();
  applyFontScale();
  render();
  toast('حجم الخط: ' + fsCurrent().name);
}

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const sheet = document.getElementById('sheet');
  if (sheet && !sheet.hidden) { e.preventDefault(); closeSheet(); }
});

const _closeSheet22 = closeSheet;
closeSheet = function () {
  const active = document.activeElement;
  _closeSheet22();
  if (active && typeof active.blur === 'function' && document.body.contains(active)) active.blur();
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  if (el.dataset.act === 'set-fs') fsSet(el.dataset.v);
});

if (!document.getElementById('a11y22')) {
  const st = document.createElement('style');
  st.id = 'a11y22';
  st.textContent = `
    @media (prefers-reduced-motion: reduce) {
      *{animation-duration:.001ms !important;transition-duration:.001ms !important}
    }
    html[data-fs="lg"] .tiny, html[data-fs="xl"] .tiny { letter-spacing: 0; }
    .icon-btn, .chip { min-height: 44px; }
  `;
  document.head.appendChild(st);
}

applyFontScale();
