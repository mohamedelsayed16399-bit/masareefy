/* مصاريفي — وحدات إضافية 31: اشتراكاتي الحقيقية + دخل الشهر الحقيقي + مقارنة الشهور الكاملة */
'use strict';

/* ================= 1) كشف الاشتراكات: بيتحمّل تغيّر المبلغ ================= */
function x31Norm(s) {
  return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().toLowerCase();
}

function x31KeyOf(t) {
  const raw = String(t.note == null ? '' : t.note).replace(/\s+/g, ' ').trim();
  if (raw.length >= 2) return { key: 'n:' + raw.toLowerCase(), label: raw };
  const c = catOf(t);
  return { key: 'c:' + (t.cat || 'other'), label: (c && c.name) || 'مصروف' };
}

function x31FixedMatch(label, cat, amount) {
  const L = x31Norm(label);
  return state.fixed.some(f => {
    const T = x31Norm(f.title);
    if (!T) return false;
    if (T === L) return true;
    if (Math.abs((Number(f.amount) || 0) - amount) < 1 && (f.cat || 'other') === cat) return true;
    if (L.length >= 4 && T.length >= 4 && (L.indexOf(T) >= 0 || T.indexOf(L) >= 0)) return true;
    return false;
  });
}

function x31Detect() {
  const inWindow = new Set(subsMonthKeys(SUBS_WINDOW));
  const cur = monthKey();
  const groups = new Map();
  const thisMonth = new Map();

  state.tx.forEach(t => {
    if (t.type === 'income') return;
    const k = monthOf(t.date);
    if (!inWindow.has(k)) return;
    const { key, label } = x31KeyOf(t);
    const amount = Number(t.amount) || 0;
    if (amount <= 0) return;
    if (k === cur) {
      if (!thisMonth.has(key)) thisMonth.set(key, []);
      thisMonth.get(key).push(amount);
    }
    let g = groups.get(key);
    if (!g) { g = { key, label, cats: {}, months: new Map(), count: 0, lastDate: t.date, lastMethod: t.method || 'cash' }; groups.set(key, g); }
    g.months.set(k, (g.months.get(k) || 0) + amount);
    g.cats[t.cat || 'other'] = (g.cats[t.cat || 'other'] || 0) + 1;
    g.count += 1;
    if (String(t.date) > String(g.lastDate)) { g.lastDate = t.date; g.lastMethod = t.method || 'cash'; }
  });

  const found = [];
  groups.forEach(g => {
    if (g.months.size < 2) return;
    const per = [...g.months.values()].map(v => round2(v)).sort((a, b) => a - b);
    const min = per[0];
    const max = per[per.length - 1];
    const med = per.length % 2 ? per[(per.length - 1) / 2] : round2((per[per.length / 2 - 1] + per[per.length / 2]) / 2);
    if (!(med > 0)) return;
    if (min > 0 && max / min > 4) return;
    const cat = Object.entries(g.cats).sort((a, b) => b[1] - a[1])[0][0];
    const monthly = Math.round(med);
    const isFixed = x31FixedMatch(g.label, cat, monthly);
    const seen = thisMonth.get(g.key) || [];
    const tol = Math.max(2, monthly * 0.15);
    const recorded = seen.some(v => Math.abs(v - monthly) <= tol);
    found.push({
      key: g.key,
      label: g.label,
      cat,
      monthly,
      months: g.months.size,
      count: g.count,
      lastDate: g.lastDate,
      method: g.lastMethod,
      isFixed,
      recorded
    });
  });

  const muted = Array.isArray(state.settings.subsMuted) ? state.settings.subsMuted.slice() : [];
  const all = found.sort((a, b) => b.monthly - a.monthly);
  const active = all.filter(s => muted.indexOf(s.key) < 0);
  const total = round2(active.reduce((a, s) => a + s.monthly, 0));
  return { all, active, total, annual: round2(total * 12), muted };
}

/* ================= 2) شيت اشتراكاتي المطوّر ================= */
function x31SubsSheet() {
  const d = subsDetect();
  const rows = d.active.map(s => {
    const c = CAT[s.cat] || CAT.other;
    const status = s.recorded
      ? `<span class="tiny" style="color:var(--brand);font-weight:800;padding:12px 0">اتسجلت ✓</span>`
      : (s.isFixed
        ? `<span class="tiny muted" style="padding:12px 0">ثابت — سجّله من الميزانية</span>`
        : `<button class="btn sm soft" style="min-height:44px;padding:10px 16px" data-act="subs-rec" data-key="${esc(s.key)}">سجّلها</button>`);
    return `<div style="padding:10px 0;border-bottom:1px solid var(--line)">
      <div class="row" style="gap:9px;align-items:center">
        <span class="avatar" style="background:${c.color}1A;flex:0 0 auto">${ic(c.icon)}</span>
        <div class="grow" style="min-width:0">
          <div class="small" style="font-weight:700;overflow-wrap:anywhere">${esc(s.label)}</div>
          <div class="tiny muted" style="margin-top:2px">${subsMonthsLabel(s.months)} · آخر مرة ${shortDate(s.lastDate)}</div>
        </div>
        <div style="flex:0 0 auto;text-align:left;min-width:0">
          <b class="small tnum" style="white-space:nowrap">${money(s.monthly)}</b>
          <div class="tiny muted" style="margin-top:2px">شهريًا</div>
        </div>
      </div>
      <div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap">
        ${status}
        <button class="btn sm ghost" style="min-height:44px;padding:10px 14px" data-act="subs-mute" data-key="${esc(s.key)}">مش اشتراك</button>
      </div>
    </div>`;
  }).join('');

  const left = d.active.filter(s => !s.recorded && !s.isFixed);
  const leftTotal = round2(left.reduce((a, s) => a + s.monthly, 0));

  openSheet(`${sheetHeader('اشتراكاتي', 'مصاريف بتتكرر عندك كل شهر')}
    ${d.active.length ? `
    <div class="card pad" style="margin-bottom:12px">
      <div class="row" style="justify-content:space-between;align-items:flex-end;gap:10px">
        <div style="min-width:0">
          <div class="tiny muted">بتدفع كل شهر</div>
          <b class="tnum" style="font-size:22px;white-space:nowrap">${money(d.total)}</b>
        </div>
        <div style="text-align:left;min-width:0">
          <div class="tiny muted">في السنة</div>
          <b class="small tnum" style="white-space:nowrap">${money(d.annual)}</b>
        </div>
      </div>
      <div class="tiny muted" style="margin-top:6px">${subsCountLabel(d.active.length)} · من آخر ${SUBS_WINDOW} شهور</div>
      ${left.length ? `<button class="btn soft" style="width:100%;margin-top:10px" data-act="subs-rec-all">سجّل الباقي الشهر ده (${money(leftTotal)})</button>`
        : `<div class="tiny" style="color:var(--brand);font-weight:700;margin-top:8px">كل الاشتراكات متسجلة الشهر ده ✓</div>`}
    </div>
    <div class="card pad" style="margin-bottom:12px">${rows}</div>
    <div class="tiny muted" style="margin-bottom:10px">بنكتشفها من العمليات اللي بتتكرر بنفس الاسم في شهور مختلفة، حتى لو المبلغ بيتغير من شهر لشهر. الاشتراك اللي مسجّل بالفعل الشهر ده مش هيتسجل تاني.</div>
    <div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">إغلاق</button></div>`
      : `<div class="card pad" style="margin-bottom:12px"><div class="empty" style="padding:10px 4px">
        <div class="art">${ic('receipt', 'xl')}</div><h3>مفيش اشتراكات متكررة</h3>
        <p>لما تسجل نفس المصروف (زي اشتراك النت) في شهور مختلفة، هيتكشف هنا تلقائيًا حتى لو المبلغ بيتغير.</p>
      </div></div>
      <div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">إغلاق</button></div>`}
    ${d.muted.length ? `<button class="btn sm ghost" style="min-height:44px;width:100%" data-act="subs-unmute">رجّع ${d.muted.length} اشتراك اتشال</button>` : ''}`);
}

/* ================= 3) تسجيل اشتراك بضغطة ================= */
function x31Record(key) {
  const d = subsDetect();
  const s = d.all.find(x => x.key === key);
  if (!s) { toast('الاشتراك مش موجود'); return false; }
  if (s.recorded) { toast('متسجل الشهر ده بالفعل'); return false; }
  state.tx.push({
    id: uid(),
    type: 'expense',
    amount: s.monthly,
    cat: s.cat,
    date: todayStr(),
    note: s.label,
    method: s.method || 'cash',
    src: 'subs',
    createdAt: Date.now()
  });
  save();
  render();
  subsSheet();
  toast('اتسجل ' + s.label + ' — ' + money(s.monthly));
  return true;
}

function x31RecordAll() {
  const d = subsDetect();
  const left = d.active.filter(s => !s.recorded && !s.isFixed);
  if (!left.length) { toast('كله متسجل الشهر ده'); return; }
  let n = 0;
  left.forEach(s => {
    state.tx.push({
      id: uid(),
      type: 'expense',
      amount: s.monthly,
      cat: s.cat,
      date: todayStr(),
      note: s.label,
      method: s.method || 'cash',
      src: 'subs',
      createdAt: Date.now() + (n++)
    });
  });
  save();
  render();
  subsSheet();
  toast('اتسجل ' + n + ' اشتراك الشهر ده');
}

/* ================= 4) بطاقة الرئيسية تستخدم نفس الكشف ================= */
function x31RecurringCandidates() {
  const d = subsDetect();
  return d.active
    .filter(s => !s.recorded && !s.isFixed)
    .map(s => ({ cat: s.cat, amount: Math.round(s.monthly), months: { size: s.months }, note: s.label }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 3);
}

/* ================= 5) دخل الشهر: الدخل المسجّل بيتحسب ================= */
const x31BaseIncome = monthIncome;

function x31RecordedIncome(key) {
  let rec = 0;
  for (const t of state.tx) {
    if (t.type !== 'income') continue;
    if (monthOf(t.date) !== key) continue;
    rec += Number(t.amount) || 0;
  }
  return round2(rec);
}

monthIncome = function (key) {
  const base = x31BaseIncome(key);
  if (state.monthIncome && state.monthIncome[key] != null) return base;
  const rec = x31RecordedIncome(key);
  return rec > base ? rec : base;
};

function x31HeroHint() {
  if (typeof view === 'undefined' || view !== 'home') return;
  const bal = document.querySelector('#view .hero-balance');
  if (!bal || bal.querySelector('[data-x31="inc"]')) return;
  const base = x31BaseIncome(month);
  const rec = x31RecordedIncome(month);
  if (!(rec > base + 0.5)) return;
  bal.insertAdjacentHTML('beforeend',
    `<div class="tiny" data-x31="inc" style="margin-top:5px;opacity:.9">+ ${money(rec - base)} دخل إضافي مسجّل الشهر ده</div>`);
}

/* ================= 6) مقارنة الشهور الكاملة في النظرة السنوية ================= */
const x31BaseYearStats = yearStats;

yearStats = function (year) {
  const st = x31BaseYearStats(year);
  try {
    const curKey = monthKey();
    if (String(year) === curKey.slice(0, 4)) {
      const curM = st.months.find(m => m.key === curKey);
      const partial = curM && curM.exp > 0 && daysElapsed(curKey) < daysInMonth(curKey);
      if (partial) {
        const full = st.months.filter(m => m.exp > 0 && m.key !== curKey);
        if (full.length) {
          st.best = full.reduce((a, b) => (b.exp < a.exp ? b : a));
          st.worst = full.reduce((a, b) => (b.exp > a.exp ? b : a));
        }
        st.partialSkipped = true;
      }
    }
  } catch (e) { }
  return st;
};

const x31BaseYearSheet = yearSheet;

yearSheet = function (year) {
  x31BaseYearSheet(year);
  try {
    const sh = document.querySelector('.sheet');
    if (!sh || sh.querySelector('[data-x31="yr"]')) return;
    if (!yearStats(yrYear).partialSkipped) return;
    const row = [...sh.querySelectorAll('.row')].find(r => /أقل شهر صرفًا/.test(r.textContent || ''));
    if (!row) return;
    const card = row.parentElement;
    if (!card) return;
    card.insertAdjacentHTML('beforeend',
      `<div class="tiny muted" data-x31="yr" style="margin-top:6px">المقارنة بين الشهور الكاملة بس — ${monthLabel(monthKey())} لسه شغال.</div>`);
  } catch (e) { }
};

/* ================= 7) التوصيل ================= */
subsDetect = x31Detect;
subsSheet = x31SubsSheet;
recurringCandidates = x31RecurringCandidates;

const x31BaseRender = render;

render = function () {
  x31BaseRender();
  try { x31HeroHint(); } catch (e) { console.error('extras31 render', e); }
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const a = el.dataset.act;
  if (a === 'subs-rec') { e.preventDefault(); x31Record(el.dataset.key); }
  else if (a === 'subs-rec-all') { e.preventDefault(); x31RecordAll(); }
});

window.X31 = { detect: subsDetect, sheet: subsSheet, record: x31Record, income: monthIncome, year: yearStats };
