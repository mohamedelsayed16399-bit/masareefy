/* مصاريفي — وحدات إضافية 34: أسماء المحافظ كاملة، تنبيه مقارنة الشهر الجاري، توضيح متوسط الأسبوع، التزاماتك الشهرية */
'use strict';

/* ============ 1) كارت المحافظ: الاسم مايتقطعش ============ */
walletsCardHTML = function () {
  const cfg = (typeof walletsCfg === 'function') ? walletsCfg() : {};
  const hasStart = METHODS.some(m => Number((cfg[m.id] || {}).start) > 0);
  const rows = METHODS.map(m => {
    const bal = methodBalance(m.id);
    return `<span style="flex:1;min-width:0;background:var(--bg-2);border-radius:11px;padding:8px 6px;text-align:center">
      <span class="tiny muted" style="display:block;line-height:1.25;min-height:25px;overflow-wrap:anywhere">${m.name}</span>
      <b class="tnum" style="font-size:13.5px;white-space:nowrap;color:${bal < 0 ? 'var(--danger)' : 'var(--ink)'}">${money(bal)}</b>
    </span>`;
  }).join('');
  return `<button class="card pad" data-act="wallets" style="display:block;width:100%;text-align:right;cursor:pointer">
    <div class="row" style="justify-content:space-between;align-items:center">
      <span class="tiny muted" style="font-weight:700">محافظك</span>
      <span class="tiny muted">${hasStart ? 'اضغط للإدارة والتحويل' : 'حدّد أرصدتك الابتدائية'}</span>
    </div>
    <div class="row" style="gap:7px;margin-top:9px;align-items:stretch">${rows}</div>
  </button>`;
};

/* ============ 2) تنبيه: مقارنة شهر لسه شغال بشهر كامل ============ */
function x34CompareNote() {
  const sh = document.querySelector('.sheet');
  if (!sh) return;
  const txt = sh.textContent || '';
  if (txt.indexOf('قارن شهرين') < 0) return;
  if (sh.querySelector('[data-x34="cmp"]')) return;
  if (month !== monthKey()) return;
  const head = sh.querySelector('.sheet-head') || sh.firstElementChild;
  if (!head) return;
  const note = `<div class="tiny" data-x34="cmp" style="margin:0 0 10px;padding:8px 10px;border-radius:10px;background:var(--bg-2);color:var(--ink)">
    ${monthLabel(monthKey())} لسه شغال (${pl(daysElapsed(monthKey()), 'يوم', 'يومين', 'أيام', 'يوم')} من ${daysInMonth(monthKey())}) — المقارنة مع شهر كامل هتبان دايمًا أقل، خد بالك.</div>`;
  head.insertAdjacentHTML('afterend', note);
}

/* ============ 3) متوسط الأسبوع: يوضّح إنه على أيام الصرف ============ */
function x34WeekAvg() {
  if (typeof view === 'undefined' || view !== 'home') return;
  const host = document.getElementById('view');
  if (!host) return;
  const els = [...host.querySelectorAll('.tiny, .small')];
  for (const el of els) {
    if (el.dataset.x34) continue;
    const t = (el.textContent || '').trim();
    const m = t.match(/^متوسط\s+([\d,\.]+)\s*ج\.م في اليوم\s*·\s*(\d+)\s*من\s*7/);
    if (!m) continue;
    el.dataset.x34 = '1';
    el.textContent = 'متوسط ' + m[1] + ' ج.م في أيام الصرف · ' + m[2] + ' من 7 أيام';
    break;
  }
}

/* ============ 4) التزاماتك الشهرية ============ */
function x34Commitments() {
  if (typeof view === 'undefined' || view !== 'budget') return;
  const host = document.getElementById('view');
  if (!host) return;
  if (document.getElementById('x34-commit')) return;
  let fixedTotal = 0;
  try {
    (state.fixed || []).forEach(fx => { if (fx.active !== false) fixedTotal += Number(fx.amount) || 0; });
  } catch (e) { }
  let subsTotal = 0, subsCount = 0;
  try {
    if (typeof subsDetect === 'function') {
      const d = subsDetect();
      d.active.forEach(s => { if (!s.isFixed) { subsTotal += s.monthly; subsCount++; } });
    }
  } catch (e) { }
  let debtTotal = 0;
  try {
    if (typeof plansList === 'function') {
      plansList().forEach(p => { if (p && p.perMonth) debtTotal += Number(p.perMonth) || 0; });
    }
  } catch (e) { }
  const total = round2(fixedTotal + subsTotal + debtTotal);
  if (!total) return;
  const inc = monthIncome(monthKey()) || 0;
  const share = inc > 0 ? Math.round((total / inc) * 100) : 0;
  const bar = inc > 0 ? `<div class="progress" style="height:7px;margin-top:8px"><i style="width:${Math.min(share, 100)}%;background:${share > 70 ? 'var(--danger)' : 'var(--brand)'}"></i></div>` : '';
  const line = (label, val) => val > 0 ? `<div class="row" style="justify-content:space-between;padding:6px 0;border-top:1px solid var(--line)">
      <span class="tiny muted">${label}</span><b class="small tnum">${money(val)}</b></div>` : '';
  const html = `<div class="section" id="x34-commit">
    <div class="section-head"><h2>التزاماتك الشهرية</h2><span class="tiny muted">ثابت + اشتراكات</span></div>
    <div class="card pad">
      <div class="row" style="justify-content:space-between;align-items:flex-end">
        <div style="min-width:0">
          <div class="tiny muted">بتلتزم بيه كل شهر</div>
          <b class="tnum" style="font-size:20px;white-space:nowrap">${money(total)}</b>
        </div>
        ${inc > 0 ? `<div class="tiny" style="text-align:left;color:${share > 70 ? 'var(--danger)' : 'var(--brand)'};font-weight:800">${share}٪ من دخلك</div>` : ''}
      </div>
      ${bar}
      <div style="margin-top:8px">
        ${line('مصاريف ثابتة', round2(fixedTotal))}
        ${line('اشتراكات (' + subsCount + ')', round2(subsTotal))}
        ${line('أقساط وديون', round2(debtTotal))}
      </div>
    </div>
  </div>`;
  const anchor = host.querySelector('.stat-grid') || host.querySelector('.card');
  if (!anchor) return;
  anchor.insertAdjacentHTML('afterend', html);
}

function x34Decorate() {
  try { x34WeekAvg(); } catch (e) { }
  try { x34Commitments(); } catch (e) { }
  try { x34CompareNote(); } catch (e) { }
}

const x34BaseRender = render;
render = function () {
  x34BaseRender();
  x34Decorate();
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  setTimeout(() => { try { x34CompareNote(); } catch (err) { } }, 90);
}, true);

window.X34 = { commitments: x34Commitments, note: x34CompareNote };
