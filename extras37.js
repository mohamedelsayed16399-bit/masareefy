/* مصاريفي — وحدات إضافية 37: نضافة سطر البند (النقطة المعلّقة)، عنوان الإعداد
   اللي كان ملزوق في وصفه، أزرار الشيت الصغيرة، وشيت «تفاصيل الأسبوع» الجديد */
'use strict';

/* ============ 0) CSS ============ */
(function () {
  if (document.getElementById('x37css')) return;
  const st = document.createElement('style');
  st.id = 'x37css';
  st.textContent = [
    /* عنوان الإعداد على سطر لوحده بدل ما يلزق في الوصف */
    '.row .tx .t1{display:block;font-size:13.5px;font-weight:700;line-height:1.25}',
    '.row .tx .t2{display:block;font-size:11.5px;color:var(--muted);line-height:1.4;margin-top:2px}',
    /* سطر البند: المقارنة على سطر مستقل بدل نقطة معلّقة في آخر السطر */
    '.x37-cmp{display:block;margin-top:3px;font-weight:700}',
    /* أزرار جوه الشيت لازم تبقى 44 على الأقل */
    '#sheetBody .btn.ghost{min-height:44px}',
    '#sheetBody .icon-btn{min-width:44px;min-height:44px}',
    /* صفوف شيت الأسبوع */
    '.x37-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid var(--line)}',
    '.x37-row:last-child{border-bottom:0}',
    '.x37-row .x37-d{font-size:12.5px;color:var(--muted);font-weight:600}',
    '.x37-row .x37-v{font-weight:800;font-size:13px;font-variant-numeric:tabular-nums;white-space:nowrap}',
    '.x37-row.today .x37-d{color:var(--brand);font-weight:800}',
    '.x37-row.zero .x37-v{color:var(--muted);font-weight:600}',
    '.x37-row.fut .x37-v{color:var(--muted);font-weight:600}',
    '.x37-kv{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid var(--line)}',
    '.x37-kv:last-child{border-bottom:0}',
    '.x37-kv .k{font-size:12px;color:var(--muted);font-weight:600}',
    '.x37-kv .v{font-weight:800;font-size:13px;font-variant-numeric:tabular-nums;text-align:left}'
  ].join('');
  document.head.appendChild(st);
})();

/* ============ 1) سطر البند: شيل النقطة المعلّقة ============ */
function x37CatLines() {
  const host = document.getElementById('view');
  if (!host) return;
  const rows = host.querySelectorAll('.cat-row .l2');
  for (const l2 of rows) {
    if (l2.dataset.x37) continue;
    const outer = l2.firstElementChild || l2;
    const spans = [...outer.querySelectorAll('span.tiny')];
    if (!spans.length) continue;
    const cmp = spans.find(s => /عن السابق|عن الشهر الماضي|زي الشهر|أول شهر|مفيش/.test(s.textContent || ''));
    if (!cmp) continue;
    const lim = spans.find(s => /حد\s/.test(s.textContent || ''));
    const headNode = outer.firstChild;
    let head = (headNode && headNode.nodeType === 3) ? headNode.textContent : '';
    head = head.replace(/\s*·\s*$/, '').trim();
    if (!head) {
      const first = outer.querySelector('span:not(.tiny)');
      head = first ? (first.textContent || '').trim() : '';
      if (first) first.remove();
    }
    l2.dataset.x37 = '1';
    const limTxt = lim ? (lim.textContent || '').replace(/^\s*·\s*/, '').replace('من حد', 'حد').trim() : '';
    const cmpTxt = (cmp.textContent || '').trim();
    const cmpCls = (cmp.className || 'tiny').replace(/\bx37-cmp\b/g, '');
    outer.innerHTML =
      (head ? '<span>' + esc(head) + '</span>' : '') +
      (limTxt ? '<span class="tiny muted"> · ' + esc(limTxt) + '</span>' : '') +
      '<span class="' + cmpCls + ' x37-cmp">' + esc(cmpTxt) + '</span>';
  }
}

/* ============ 2) بيانات الأسبوع ============ */
function x37WeekData() {
  const now = new Date();
  const start = weekStart(now);
  const end = new Date(start); end.setDate(start.getDate() + 6);
  const pStart = new Date(start); pStart.setDate(start.getDate() - 7);
  const pEnd = new Date(start); pEnd.setDate(start.getDate() - 1);
  const todayK = ymd(now);
  const cur = spendBetween(start, end);
  const prev = spendBetween(pStart, pEnd);
  const days = [];
  let gone = 0, freeDays = 0, count = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const k = ymd(d);
    const v = spendBetween(d, d);
    const fut = k > todayK;
    days.push({ k: k, d: d, v: v, fut: fut, today: k === todayK });
    if (!fut) { gone++; if (!v) freeDays++; }
  }
  const byCat = {};
  let big = null;
  for (const t of state.tx) {
    if (t.type !== 'expense') continue;
    if (t.date < ymd(start) || t.date > ymd(end)) continue;
    count++;
    const amt = Number(t.amount) || 0;
    byCat[t.cat] = (byCat[t.cat] || 0) + amt;
    if (!big || amt > (Number(big.amount) || 0)) big = t;
  }
  const top = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0] || null;
  return { start: start, end: end, cur: cur, prev: prev, days: days, gone: gone, freeDays: freeDays, count: count, top: top, big: big };
}

/* ============ 3) شيت «تفاصيل الأسبوع» ============ */
function x37WeekSheet() {
  const w = x37WeekData();
  const diff = w.prev > 0 ? ((w.cur - w.prev) / w.prev) * 100 : null;
  const badge = w.cur === 0
    ? '<span class="tiny muted">لسه ما صرفتش</span>'
    : (diff === null ? '<span class="tiny muted">أول أسبوع فيه بيانات</span>'
      : '<span class="wk-badge ' + (diff > 0 ? 'bad' : 'good') + '">' + (diff > 0 ? '▲' : '▼') + ' ' + pct(Math.abs(diff)) + ' عن الأسبوع اللي فات</span>');
  const avg = Math.round(w.cur / Math.max(w.gone, 1));
  const rows = w.days.map(function (x) {
    const cls = 'x37-row' + (x.today ? ' today' : '') + (x.fut ? ' fut' : (x.v ? '' : ' zero'));
    const label = DAYS_AR[x.d.getDay()] + ' ' + x.d.getDate() + (x.today ? ' · النهاردة' : '');
    const val = x.fut ? 'لسه' : (x.v ? money(x.v) : 'مفيش صرف');
    return '<div class="' + cls + '"><span class="x37-d">' + label + '</span><span class="x37-v">' + val + '</span></div>';
  }).join('');
  const topTxt = w.top ? (catOf({ cat: w.top[0], type: 'expense' }).name + ' · ' + money(w.top[1])) : 'مفيش صرف';
  const bigTxt = w.big ? ((w.big.note || catOf(w.big).name) + ' · ' + money(w.big.amount)) : 'مفيش عمليات';
  const diffTxt = (w.prev === 0 && w.cur === 0) ? 'مفيش بيانات للمقارنة'
    : (w.prev === 0 ? 'أول أسبوع فيه بيانات'
      : (diff === null ? 'مفيش بيانات للمقارنة'
        : (diff > 0 ? 'أعلى بـ ' + money(Math.round(w.cur - w.prev)) : (diff < 0 ? 'أقل بـ ' + money(Math.round(w.prev - w.cur)) : 'زي الأسبوع اللي فات'))));

  openSheet(sheetHeader('تفاصيل الأسبوع', DAYS_AR[w.start.getDay()] + ' ' + w.start.getDate() + ' — ' + DAYS_AR[w.end.getDay()] + ' ' + w.end.getDate()) +
    (w.cur === 0
      ? '<div class="card pad" style="margin-bottom:10px">' +
          '<div class="tiny muted">صرفت الأسبوع ده</div>' +
          '<div style="font-weight:800;font-size:16px;margin-top:7px">مفيش صرف الأسبوع ده لحد دلوقتي</div>' +
          '<div class="tiny muted" style="margin-top:6px;line-height:1.5">' + (w.gone > 0 ? 'عدّت ' + (w.gone === 1 ? 'يوم واحد' : (w.gone === 2 ? 'يومين' : w.gone + ' أيام')) + ' من غير أي عملية. ' : '') + 'سجّل أول عملية وهيظهر هنا على طول.</div>' +
        '</div>'
      : '<div class="card pad" style="margin-bottom:10px">' +
          '<div class="tiny muted">صرفت الأسبوع ده</div>' +
          '<div class="row" style="justify-content:space-between;align-items:flex-end;gap:8px;margin-top:4px">' +
            '<div class="wk-v">' + num(w.cur) + ' <span>ج.م</span></div>' + badge +
          '</div>' +
          '<div class="tiny muted" style="margin-top:7px">' + pl(w.count, 'عملية', 'عمليتين', 'عمليات', 'عملية') + ' · متوسط ' + money(avg) + ' في اليوم · ' + (w.freeDays === 0 ? 'صرفت كل يوم' : (w.freeDays === 1 ? 'يوم واحد من غير صرف' : w.freeDays + ' أيام من غير صرف')) + '</div>' +
        '</div>') +
    '<div class="tiny muted" style="font-weight:700;margin:12px 2px 6px">يوم بيوم</div>' +
    '<div class="card pad">' + rows + '</div>' +
    '<div class="tiny muted" style="font-weight:700;margin:14px 2px 6px">الخلاصة</div>' +
    '<div class="card pad">' +
      '<div class="x37-kv"><span class="k">أكتر بند</span><span class="v">' + esc(topTxt) + '</span></div>' +
      '<div class="x37-kv"><span class="k">أكبر عملية</span><span class="v">' + esc(bigTxt) + '</span></div>' +
      '<div class="x37-kv"><span class="k">الأسبوع اللي فات</span><span class="v">' + (w.prev ? money(w.prev) : 'مفيش صرف') + '</span></div>' +
      '<div class="x37-kv"><span class="k">الفرق</span><span class="v">' + esc(diffTxt) + '</span></div>' +
      '<div class="x37-kv"><span class="k">فاضل في الأسبوع</span><span class="v">' + (function(n){ return n === 0 ? 'خلص' : (n === 1 ? 'يوم واحد' : (n === 2 ? 'يومين' : n + ' أيام')); })(Math.max(7 - w.gone, 0)) + '</span></div>' +
    '</div>' +
    '<div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">تمام</button></div>');
}

/* ============ 4) زر «تفاصيل الأسبوع» في كارت أسبوعك ============ */
function x37WeekBtn() {
  if (typeof view === 'undefined' || view !== 'home') return;
  const card = document.querySelector('#view .card.wk');
  if (!card) return;
  if (card.querySelector('[data-act="x37-week"]')) return;
  card.insertAdjacentHTML('beforeend',
    '<button class="btn sm soft" data-act="x37-week" style="width:100%;margin-top:10px;min-height:44px">تفاصيل الأسبوع ←</button>');
}

/* ============ 5) ربط ============ */
document.addEventListener('click', function (e) {
  const t = e.target;
  const btn = t && t.closest ? t.closest('[data-act="x37-week"]') : null;
  if (!btn) return;
  e.preventDefault();
  e.stopPropagation();
  try { x37WeekSheet(); } catch (err) { }
}, true);

/* بعض الملفات بتعيد بناء صفوف البنود بعد الرندر، فبنراقب ونعيد التطبيق */
function x37Watch() {
  const host = document.getElementById('view');
  if (!host || host.dataset.x37w) return;
  host.dataset.x37w = '1';
  const mo = new MutationObserver(function () {
    try { if (view === 'reports' || view === 'budget') x37CatLines(); } catch (e) { }
  });
  mo.observe(host, { childList: true, subtree: true });
}
function x37Sweep() {
  try { x37WeekBtn(); } catch (e) { }
  try { x37CatLines(); } catch (e) { }
  try { x37Watch(); } catch (e) { }
}

const _renderCore37 = render;
render = function () {
  _renderCore37();
  x37Sweep();
};
x37Sweep();
