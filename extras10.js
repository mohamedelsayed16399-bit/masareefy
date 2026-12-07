/* مصاريفي — وحدات إضافية 10: اشتراكاتي (كشف المصاريف المتكررة) */
'use strict';

const SUBS_WINDOW = 6;

function subsMonthKeys(n) {
  const out = [];
  let k = monthKey();
  for (let i = 0; i < n; i++) { out.push(k); k = addMonths(k, -1); }
  return out;
}

function subsLabelOf(t) {
  const note = String(t.note || '').trim().replace(/\s+/g, ' ');
  if (note.length >= 2) return { key: 'n:' + note.toLowerCase(), label: note };
  return { key: 'c:' + (t.cat || 'other'), label: (catOf(t).name || 'مصروف') };
}

function subsDetect() {
  const inWindow = new Set(subsMonthKeys(SUBS_WINDOW));
  const groups = new Map();
  state.tx.forEach(t => {
    if (t.type === 'income') return;
    if (!inWindow.has(monthOf(t.date))) return;
    const { key, label } = subsLabelOf(t);
    let g = groups.get(key);
    if (!g) { g = { key, label, cat: t.cat || 'other', items: [] }; groups.set(key, g); }
    g.items.push(t);
  });

  const found = [];
  groups.forEach(g => {
    const months = new Set(g.items.map(t => monthOf(t.date)));
    if (months.size < 2) return;
    const amounts = g.items.map(t => round2(Number(t.amount) || 0)).sort((a, b) => a - b);
    const min = amounts[0], max = amounts[amounts.length - 1];
    const med = amounts[Math.floor(amounts.length / 2)];
    if (!(med > 0)) return;
    if (max / min > 1.25) return;
    const last = g.items.slice().sort((a, b) => b.date.localeCompare(a.date))[0];
    found.push({
      key: g.key,
      label: g.label,
      cat: g.cat,
      monthly: round2(Number(last.amount) || 0),
      months: months.size,
      count: g.items.length,
      lastDate: last.date
    });
  });

  const muted = Array.isArray(state.settings.subsMuted) ? state.settings.subsMuted : [];
  const all = found.sort((a, b) => b.monthly - a.monthly);
  const active = all.filter(s => muted.indexOf(s.key) < 0);
  const total = round2(active.reduce((a, s) => a + s.monthly, 0));
  return { all, active, total, muted };
}

function subsMonthsLabel(n) {
  if (n === 2) return 'شهرين';
  if (n <= 10) return n + ' شهور';
  return pl(n, 'شهر', 'شهرين', 'شهور', 'شهر');
}

function subsCountLabel(n) {
  if (n === 1) return 'اشتراك واحد';
  if (n === 2) return 'اشتراكين';
  return n <= 10 ? n + ' اشتراكات' : n + ' اشتراك';
}

function subsCardHTML() {
  const d = subsDetect();
  if (!d.active.length) return '';
  return `<div class="card pad" style="margin-bottom:12px">
    <div class="row" style="gap:12px;align-items:flex-start">
      <span style="color:var(--brand)">${ic('receipt', 'xl')}</span>
      <div class="grow">
        <b class="small">اشتراكاتك المتكررة</b>
        <div class="tiny muted" style="margin-top:3px">${subsCountLabel(d.active.length)} ${d.active.length === 1 ? 'بيتكرر' : 'بيتكرروا'} كل شهر — إجمالي ${money(d.total)} في الشهر.</div>
      </div>
    </div>
    <button class="btn soft" style="width:100%;margin-top:10px" data-act="subs-open">شوف التفاصيل</button>
  </div>`;
}

function subsSheet() {
  const d = subsDetect();
  const rows = d.active.map(s => `<div class="row" style="gap:10px;padding:10px 0;border-bottom:1px solid var(--line)">
      <span class="avatar" style="background:${(CAT[s.cat] || CAT.other).color}1A">${ic((CAT[s.cat] || CAT.other).icon)}</span>
      <div class="grow" style="min-width:0">
        <div class="small" style="font-weight:700">${esc(s.label)}</div>
        <div class="tiny muted">${subsMonthsLabel(s.months)} · آخر مرة ${shortDate(s.lastDate)}</div>
      </div>
      <div style="text-align:left">
        <div class="small" style="font-weight:700">${money(s.monthly)}</div>
        <button class="link tiny" data-act="subs-mute" data-key="${esc(s.key)}" style="color:var(--muted);font-weight:700">مش اشتراك</button>
      </div>
    </div>`).join('');

  openSheet(`${sheetHeader('اشتراكاتي', 'مصاريف بتتكرر عندك كل شهر')}
    ${d.active.length ? `<div class="card pad" style="margin-bottom:12px">
      <div class="row" style="justify-content:space-between;align-items:center">
        <span class="small muted">بتدفع كل شهر</span>
        <b style="font-size:20px">${money(d.total)}</b>
      </div>
      <div class="tiny muted" style="margin-top:4px">${subsCountLabel(d.active.length)} في آخر ${SUBS_WINDOW} شهور</div>
    </div>
    <div class="card pad" style="margin-bottom:12px">${rows}</div>
    <div class="tiny muted" style="margin-bottom:10px">بنكتشفها من العمليات اللي بتتكرر بنفس الاسم والمبلغ في شهور مختلفة. لو حاجة مش اشتراك، اضغط «مش اشتراك» وهتختفي.</div>
    <div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">إغلاق</button></div>`
    : `<div class="card pad" style="margin-bottom:12px"><div class="empty" style="padding:10px 4px">
        <div class="art">${ic('receipt', 'xl')}</div><h3>مفيش اشتراكات متكررة</h3>
        <p>لما تسجل نفس المصروف (زي اشتراك النت) في شهور مختلفة، هيتكشف هنا تلقائيًا.</p>
      </div></div>
      <div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">إغلاق</button></div>`}
    ${d.muted.length ? `<button class="link tiny" data-act="subs-unmute" style="color:var(--muted)">رجّع ${d.muted.length} اشتراك اتشال</button>` : ''}`);
}

function subsMute(key) {
  if (!key) return;
  const list = Array.isArray(state.settings.subsMuted) ? state.settings.subsMuted.slice() : [];
  if (list.indexOf(key) < 0) list.push(key);
  state.settings.subsMuted = list;
  save();
  render();
  subsSheet();
  toast('اتشال من الاشتراكات');
}

function subsUnmute() {
  state.settings.subsMuted = [];
  save(); render(); subsSheet();
  toast('رجّعت الاشتراكات المخفية');
}

function decorate24() {
  const root = document.getElementById('view');
  if (!root) return;
  if (view === 'reports') {
    if (root.querySelector('[data-act="subs-open"]')) return;
    const grid = root.querySelector('.stat-grid');
    if (grid) grid.insertAdjacentHTML('afterend', subsCardHTML());
  } else if (view === 'settings') {
    const card = root.querySelector('.card.pad');
    if (!card || card.querySelector('[data-act="subs-info"]')) return;
    const d = subsDetect();
    const sub = d.active.length ? subsCountLabel(d.active.length) + ' · ' + money(d.total) + ' شهريًا' : 'مفيش اشتراكات متكررة';
    card.insertAdjacentHTML('beforeend', `<button class="setting" data-act="subs-info">
      <span class="ic">${ic('receipt')}</span>
      <span class="tx"><span class="t1">اشتراكاتي</span><span class="t2">${esc(sub)}</span></span>
      <span class="arrow">←</span></button>`);
  }
}

const _render24 = render;
render = function () {
  _render24();
  try { decorate24(); } catch (e) { console.error('extras24 render', e); }
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const a = el.dataset.act;
  if (a === 'subs-open' || a === 'subs-info') subsSheet();
  else if (a === 'subs-mute') subsMute(el.dataset.key);
  else if (a === 'subs-unmute') subsUnmute();
});

window.SUBS_TEST = { detect: subsDetect, sheet: subsSheet, mute: subsMute, unmute: subsUnmute };
