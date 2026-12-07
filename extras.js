/* مصاريفي — وحدات إضافية (تفاصيل، تقويم، أسبوع، أهداف، استيراد) */
/* ============================ تفاصيل بند ============================ */
function openCatDrill(catId) {
  const c = CAT[catId] || CAT.other;
  const list = state.tx
    .filter(t => t.type === 'expense' && monthOf(t.date) === month && t.cat === catId)
    .sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt || 0) - (a.createdAt || 0));
  const total = list.reduce((a, t) => a + Number(t.amount || 0), 0);
  const avg = list.length ? total / list.length : 0;
  const dayAvg = total / Math.max(daysElapsed(month), 1);
  const limit = limitFor(catId, month);
  const allExp = totals(month).exp;
  const usedPct = allExp > 0 ? (total / allExp) * 100 : 0;
  const big = list.slice().sort((a, b) => b.amount - a.amount)[0];
  openSheet(`${sheetHeader(c.name, monthLabel(month) + ' · ' + pl(list.length, 'عملية', 'عمليتين', 'عمليات', 'عملية'))}
    <div class="stat-grid" style="margin-bottom:12px">
      <div class="stat"><div class="k">إجمالي البند</div><div class="v">${num(total)}</div><div class="d">${pct(usedPct)} من مصروف الشهر</div></div>
      <div class="stat"><div class="k">متوسط العملية</div><div class="v">${num(Math.round(avg))}</div><div class="d">${num(Math.round(dayAvg))} ج.م/يوم</div></div>
    </div>
    ${limit > 0 ? `<div class="card pad" style="margin-bottom:12px">
      <div class="row" style="justify-content:space-between"><span class="small" style="font-weight:700">حد الميزانية</span><span class="small tnum ${total > limit ? 'tone-bad' : 'muted'}">${num(total)} من ${num(limit)}</span></div>
      <div class="progress" style="height:7px;margin-top:8px"><i style="width:${clamp((total / limit) * 100, 2, 100)}%;background:${total > limit ? 'var(--danger)' : c.color}"></i></div>
    </div>` : ''}
    ${big && list.length > 1 ? `<div class="tiny muted" style="margin:0 2px 8px">أكبر عملية: ${esc(big.note || c.name)} — ${money(big.amount)} (${dayLabel(big.date)})</div>` : ''}
    ${list.length ? `<div class="tx-list">${list.map(txRowHTML).join('')}</div>`
      : `<div class="empty" style="padding:18px 6px"><div class="art">${ic('search','xl')}</div><h3>مفيش عمليات في البند ده</h3><p>مفيش أي مصروف مسجّل على ${esc(c.name)} في ${monthLabel(month)}.</p></div>`}
    <div class="sheet-actions">
      <button class="btn ghost" data-act="close-sheet">تمام</button>
      <button class="btn" data-act="add">${ic('plus')} أضف عملية</button>
    </div>`);
}

/* ============================ صورة الملخص ============================ */
function monthCanvas(key) {
  const W = 1080, H = 1350;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0B3B34'); bg.addColorStop(0.55, '#116052'); bg.addColorStop(1, '#0A2F2A');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.textAlign = 'right'; g.direction = 'rtl'; g.textBaseline = 'alphabetic';
  const font = (w, size) => `${w} ${size}px "Segoe UI", system-ui, "Noto Sans Arabic", "Tahoma", sans-serif`;
  const t = totals(key);
  const inc = monthIncome(key) || t.inc;
  const saved = inc - t.exp;
  const rows = Object.entries(spendByCat(key)).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const maxRow = rows.length ? rows[0][1] : 1;
  const R = W - 90;
  const L = 90;

  g.fillStyle = 'rgba(255,255,255,.14)';
  g.beginPath();
  if (g.roundRect) g.roundRect(L, 90, W - L * 2, 150, 34); else g.rect(L, 90, W - L * 2, 150);
  g.fill();
  g.fillStyle = '#FFFFFF'; g.font = font(800, 58);
  g.fillText('مصاريفي', R - 36, 165);
  g.fillStyle = 'rgba(255,255,255,.78)'; g.font = font(600, 34);
  g.fillText(monthLabel(key), R - 36, 215);
  g.textAlign = 'left';
  g.fillStyle = 'rgba(255,255,255,.6)'; g.font = font(600, 28);
  g.fillText('ملخص الشهر', L + 36, 200);
  g.textAlign = 'right';

  const bw = (W - L * 2 - 30) / 2;
  const blocks = [
    { label: 'الدخل', value: money(inc), x: R - bw },
    { label: 'المصروف', value: money(t.exp), x: R - bw * 2 - 30 }
  ];
  blocks.forEach((b, i) => {
    g.fillStyle = 'rgba(255,255,255,.10)';
    g.beginPath();
    if (g.roundRect) g.roundRect(b.x, 290, bw, 210, 30); else g.rect(b.x, 290, bw, 210);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.62)'; g.font = font(600, 30);
    g.fillText(b.label, b.x + bw - 30, 348);
    g.fillStyle = i === 0 ? '#7BE3B4' : '#FFC9A3'; g.font = font(800, 46);
    g.fillText(b.value, b.x + bw - 30, 425);
    g.fillStyle = 'rgba(255,255,255,.5)'; g.font = font(600, 24);
    g.fillText(i === 0 ? monthLabel(key) : (inc > 0 ? pct((t.exp / inc) * 100) + ' من الدخل' : 'بدون دخل محدد'), b.x + bw - 30, 470);
  });

  g.fillStyle = 'rgba(255,255,255,.9)'; g.font = font(700, 34);
  g.fillText((saved >= 0 ? 'الادخار: ' : 'العجز: ') + money(Math.abs(saved)), R, 585);

  g.fillStyle = 'rgba(255,255,255,.6)'; g.font = font(600, 30);
  g.fillText('أكبر البنود', R, 665);
  let y = 720;
  if (!rows.length) {
    g.fillStyle = 'rgba(255,255,255,.75)'; g.font = font(600, 32);
    g.fillText('مفيش مصاريف مسجلة الشهر ده', R, y + 30);
  }
  rows.forEach(([id, v]) => {
    const c = CAT[id] || CAT.other;
    g.fillStyle = 'rgba(255,255,255,.94)'; g.font = font(700, 32);
    g.fillText(c.name, R, y);
    g.fillStyle = 'rgba(255,255,255,.66)'; g.font = font(600, 28);
    g.textAlign = 'left';
    g.fillText(money(v), L, y);
    g.textAlign = 'right';
    const barW = Math.max((v / maxRow) * (W - L * 2), 8);
    g.fillStyle = 'rgba(255,255,255,.14)';
    g.beginPath();
    if (g.roundRect) g.roundRect(L, y + 16, W - L * 2, 12, 6); else g.rect(L, y + 16, W - L * 2, 12);
    g.fill();
    g.fillStyle = c.color || '#7BE3B4';
    g.beginPath();
    if (g.roundRect) g.roundRect(R - barW, y + 16, barW, 12, 6); else g.rect(R - barW, y + 16, barW, 12);
    g.fill();
    y += 86;
  });

  g.fillStyle = 'rgba(255,255,255,.45)'; g.font = font(600, 26);
  g.fillText('من تطبيق مصاريفي — بياناتك على جهازك', R, H - 90);
  g.textAlign = 'left';
  g.fillText(location.host ? location.host + location.pathname : '', L, H - 90);
  return cv;
}

function shareMonthImage() {
  let cv;
  try { cv = monthCanvas(month); } catch (e) { toast('تعذّر إنشاء الصورة'); return; }
  cv.toBlob(async (blob) => {
    if (!blob) { toast('تعذّر إنشاء الصورة'); return; }
    const name = 'masareefy-' + month + '.png';
    const file = new File([blob], name, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'ملخص مصاريفي' }); return; } catch (e) { }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1500);
    toast('تم تنزيل صورة الملخص');
  }, 'image/png');
}

/* ============================ تقويم الصرف ============================ */
function heatmapHTML(key) {
  const dim = daysInMonth(key);
  const [yy, mm] = key.split('-').map(Number);
  const startOffset = (new Date(yy, mm - 1, 1).getDay() + 1) % 7; // السبت أول الأسبوع
  const byDay = {};
  for (const t of state.tx) {
    if (t.type !== 'expense' || monthOf(t.date) !== key) continue;
    const d = Number(String(t.date).slice(8, 10));
    byDay[d] = (byDay[d] || 0) + (Number(t.amount) || 0);
  }
  const max = Math.max(1, ...Object.values(byDay));
  const isNow = key === monthKey();
  const todayD = new Date().getDate();
  const heads = ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'];
  let cells = '';
  for (let i = 0; i < startOffset; i++) cells += '<span class="hm-pad" aria-hidden="true"></span>';
  for (let d = 1; d <= dim; d++) {
    const v = byDay[d] || 0;
    const r = v ? clamp(v / max, 0.16, 1) : 0;
    const style = v ? `background:rgba(14,124,102,${(0.10 + r * 0.72).toFixed(2)});color:${r > 0.5 ? '#fff' : 'var(--ink)'};border-color:transparent` : '';
    const today = isNow && d === todayD ? ' today' : '';
    cells += `<button class="hm-cell${today}" data-act="day-drill" data-day="${d}" style="${style}" aria-label="${d} ${monthLabel(key)}${v ? ' — ' + money(v) : ''}">${d}${v ? `<span>${shortMoney(v)}</span>` : ''}</button>`;
  }
  return `<div class="hm">${heads.map(h => `<div class="hm-head">${h}</div>`).join('')}${cells}</div>
  <div class="hm-legend"><span class="tiny muted">أقل</span>${[0.14, 0.34, 0.58, 0.85].map(a => `<i style="background:rgba(14,124,102,${a})"></i>`).join('')}<span class="tiny muted">أكثر</span></div>`;
}

function openDaySheet(day) {
  const date = month + '-' + String(day).padStart(2, '0');
  const list = state.tx.filter(t => t.date === date).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  const exp = list.filter(t => t.type === 'expense').reduce((a, t) => a + Number(t.amount || 0), 0);
  const inc = list.filter(t => t.type === 'income').reduce((a, t) => a + Number(t.amount || 0), 0);
  const sub = [exp ? num(exp) + ' ج.م مصروف' : '', inc ? num(inc) + ' ج.م دخل' : ''].filter(Boolean).join(' · ') || 'مفيش عمليات';
  openSheet(`${sheetHeader(dayLabel(date), sub)}
    ${list.length ? `<div class="tx-list">${list.map(txRowHTML).join('')}</div>`
      : `<div class="empty" style="padding:16px 6px"><div class="art">${ic('calendar','xl')}</div><h3>اليوم ده فاضي</h3><p>أضف اللي صرفته في ${dayLabel(date)}.</p></div>`}
    <div class="sheet-actions">
      <button class="btn ghost" data-act="close-sheet">تمام</button>
      <button class="btn" data-act="add-day" data-day="${date}">${ic('plus')} أضف في اليوم ده</button>
    </div>`);
}

/* ============================ مصاريف ثابتة مستحقة ============================ */
function dueFixedHTML() {
  if (month !== monthKey() || !state.fixed.length) return '';
  const today = new Date().getDate();
  const due = state.fixed.filter(fx =>
    (Number(fx.day) || 1) <= today &&
    !state.tx.some(t => t.fixedId === fx.id && monthOf(t.date) === month)
  );
  if (!due.length) return '';
  const total = due.reduce((a, f) => a + (Number(f.amount) || 0), 0);
  return `<div class="card due-card">
    <div class="row" style="justify-content:space-between;align-items:flex-start;gap:10px">
      <div>
        <div class="tiny muted" style="font-weight:700">مستحق عليك الشهر ده</div>
        <div class="due-v">${num(total)} <span>ج.م</span></div>
      </div>
      <span class="due-badge">${due.length} مصروف ثابت</span>
    </div>
    <div class="due-list">
      ${due.map(fx => `<div class="due-row">
        <span class="due-name">${esc(fx.title)}<i>يوم ${Number(fx.day) || 1}</i></span>
        <span class="tnum due-amt">${money(fx.amount)}</span>
        <button class="btn sm" data-act="record-fixed" data-id="${fx.id}">سجّل</button>
      </div>`).join('')}
    </div>
  </div>`;
}

/* ============================ الأسبوع ============================ */
function weekStart(d) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - ((x.getDay() + 1) % 7)); // السبت أول الأسبوع
  return x;
}
function spendBetween(start, end) {
  const a = ymd(start), b = ymd(end);
  let sum = 0;
  for (const t of state.tx) {
    if (t.type !== 'expense') continue;
    if (t.date >= a && t.date <= b) sum += Number(t.amount) || 0;
  }
  return sum;
}
function ymd(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
const WK_SHORT = { 6: 'س', 0: 'ح', 1: 'ن', 2: 'ث', 3: 'ر', 4: 'خ', 5: 'ج' };
function weekCardHTML() {
  if (month !== monthKey()) return '';
  const now = new Date();
  const start = weekStart(now);
  const end = new Date(start); end.setDate(start.getDate() + 6);
  const cur = spendBetween(start, end);
  const pStart = new Date(start); pStart.setDate(start.getDate() - 7);
  const pEnd = new Date(start); pEnd.setDate(start.getDate() - 1);
  const prev = spendBetween(pStart, pEnd);
  const daysGone = Math.min(Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - start) / 86400000) + 1, 7);
  const avg = cur / Math.max(daysGone, 1);
  const diff = prev > 0 ? ((cur - prev) / prev) * 100 : null;
  const bars = [];
  const maxDay = Math.max(1, ...Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start); d.setDate(start.getDate() + i);
    return spendBetween(d, d);
  }));
  for (let i = 0; i < 7; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const v = spendBetween(d, d);
    const isFuture = d > now;
    const h = v ? Math.max(Math.round((v / maxDay) * 46), 4) : 2;
    bars.push(`<div class="wk-col"><div class="wk-bar ${isFuture ? 'fut' : ''}" style="height:${h}px" title="${dayLabel(ymd(d))}: ${money(v)}"></div><span>${WK_SHORT[d.getDay()]}</span></div>`);
  }
  return `<div class="section-head"><h2>أسبوعك</h2><span class="tiny muted">${DAYS_AR[start.getDay()]} ${start.getDate()} — ${DAYS_AR[end.getDay()]} ${end.getDate()}</span></div>
  <div class="card pad wk">
    <div class="row" style="justify-content:space-between;align-items:flex-end;gap:8px">
      <div>
        <div class="tiny muted">صرفت الأسبوع ده</div>
        <div class="wk-v">${num(cur)} <span>ج.م</span></div>
      </div>
      ${cur === 0 ? '<span class="tiny muted">لسه ما صرفتش الأسبوع ده</span>'
        : (diff === null || prev === 0 ? '<span class="tiny muted">أول أسبوع فيه بيانات</span>'
        : `<span class="wk-badge ${diff > 0 ? 'bad' : 'good'}">${diff > 0 ? '▲' : '▼'} ${pct(Math.abs(diff))} عن الأسبوع اللي فات</span>`)}
    </div>
    <div class="wk-bars">${bars.join('')}</div>
    <div class="tiny muted" style="margin-top:8px">متوسط ${num(Math.round(avg))} ج.م في اليوم · ${daysGone} من 7 أيام</div>
  </div>`;
}

/* ============================ أهداف على الرئيسية ============================ */
function goalsStripHTML() {
  if (!state.goals.length) return '';
  const list = state.goals.slice(0, 2);
  return `<div class="section-head"><h2>أهدافك</h2><button class="link" data-act="go-budget">الكل ←</button></div>
  <div class="goals-strip">
    ${list.map(g => {
      const p = g.target > 0 ? clamp((g.saved / g.target) * 100, 0, 100) : 0;
      return `<div class="goal-mini">
        <div class="row" style="justify-content:space-between;gap:6px"><b>${esc(g.title)}</b><span class="tiny muted">${pct(p)}</span></div>
        <div class="progress" style="height:6px;margin:7px 0 6px"><i style="width:${p}%;background:${p >= 100 ? 'var(--ok)' : 'var(--brand)'}"></i></div>
        <div class="row" style="justify-content:space-between;align-items:center">
          <span class="tiny muted">${num(g.saved)} من ${num(g.target)}</span>
          ${p < 100 ? `<button class="btn sm soft" data-act="add-to-goal" data-id="${g.id}">أضف</button>` : '<span class="tiny tone-good" style="font-weight:700">وصلت!</span>'}
        </div>
      </div>`;
    }).join('')}
  </div>`;
}

/* ============================ مصاريف متكررة ============================ */
function recurringCandidates() {
  const months = [monthKey(), addMonths(monthKey(), -1), addMonths(monthKey(), -2)];
  const map = {};
  for (const t of state.tx) {
    if (t.type !== 'expense' || t.fixedId) continue;
    const k = monthOf(t.date);
    if (!months.includes(k)) continue;
    const amount = Math.round(Number(t.amount) || 0);
    if (!amount) continue;
    const key = t.cat + '|' + amount;
    map[key] = map[key] || { cat: t.cat, amount, months: new Set(), note: t.note || '' };
    map[key].months.add(k);
    if (t.note) map[key].note = t.note;
  }
  return Object.values(map)
    .filter(x => x.months.size >= 2)
    .filter(x => !state.fixed.some(f => f.cat === x.cat && Math.abs((Number(f.amount) || 0) - x.amount) < 1))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 3);
}
function recurringHTML() {
  const list = recurringCandidates();
  if (!list.length) return '';
  return `<div class="section-head"><h2>مصاريف بتتكرر</h2><span class="tiny muted">حوّلها لثابتة</span></div>
  <div class="card pad">
    ${list.map(x => {
      const c = CAT[x.cat] || CAT.other;
      return `<div class="rec-row">
        <span class="avatar" style="background:${c.color}1A">${ic(c.icon)}</span>
        <div class="grow"><b>${esc(x.note || c.name)}</b><div class="tiny muted">${money(x.amount)} · ${x.months.size} شهور</div></div>
        <button class="btn sm soft" data-act="fix-recurring" data-cat="${x.cat}" data-amount="${x.amount}" data-note="${esc(x.note || c.name)}">خليها ثابتة</button>
      </div>`;
    }).join('')}
  </div>`;
}

/* ============================ استيراد كشف حساب ============================ */
const AR_DIGITS = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' };
const normDigits = (s) => String(s == null ? '' : s).replace(/[٠-٩]/g, (d) => AR_DIGITS[d] || d);

function parseCSVText(text) {
  const clean = String(text || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const firstLine = clean.split('\n')[0] || '';
  const cands = ['\t', ';', ','];
  let delim = ',', best = -1;
  for (const c of cands) {
    const n = firstLine.split(c).length;
    if (n > best) { best = n; delim = c; }
  }
  const rows = [];
  let row = [], cell = '', inQ = false;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQ) {
      if (ch === '"') { if (clean[i + 1] === '"') { cell += '"'; i++; } else inQ = false; }
      else cell += ch;
    } else if (ch === '"') inQ = true;
    else if (ch === delim) { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  row.push(cell);
  rows.push(row);
  return rows.map(r => r.map(c => String(c).trim())).filter(r => r.some(c => c !== ''));
}

function parseAmountAny(raw) {
  let s = normDigits(raw).trim();
  if (!s) return NaN;
  const neg = /^\(.*\)$/.test(s) || /^-/.test(s) || /^-/.test(s.replace(/[^\d-]/g, ''));
  s = s.replace(/[^\d.,]/g, '');
  if (!s) return NaN;
  const lastDot = s.lastIndexOf('.'), lastComma = s.lastIndexOf(',');
  if (lastDot >= 0 && lastComma >= 0) {
    if (lastDot > lastComma) s = s.replace(/,/g, '');
    else s = s.replace(/\./g, '').replace(',', '.');
  } else if (lastComma >= 0) {
    const after = s.length - lastComma - 1;
    s = (after === 1 || after === 2) ? s.replace(',', '.') : s.replace(/,/g, '');
  }
  const v = parseFloat(s);
  if (!isFinite(v)) return NaN;
  return neg ? -Math.abs(v) : v;
}

function parseDateAny(raw) {
  const s = normDigits(raw).trim();
  if (!s) return '';
  const p2 = (x) => String(Number(x)).padStart(2, '0');
  let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (m) {
    const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
    if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) return y + '-' + p2(mo) + '-' + p2(d);
  }
  m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/);
  if (m) {
    let a = Number(m[1]), b = Number(m[2]), y = m[3];
    if (y.length === 2) y = '20' + y;
    let d = a, mo = b;
    if (mo > 12 && d <= 12) { d = b; mo = a; }
    if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) return y + '-' + p2(mo) + '-' + p2(d);
  }
  const t = Date.parse(s);
  if (!isNaN(t)) return ymd(new Date(t));
  return '';
}

const CAT_HINTS = [
  ['rent', ['إيجار', 'ايجار', 'rent']],
  ['bills', ['فاتورة', 'كهربا', 'كهرباء', 'غاز', 'مياه', 'نت', 'إنترنت', 'انترنت', 'شحن', 'bill', 'internet', 'vodafone', 'orange', 'we ', 'etisalat']],
  ['transport', ['بنزين', 'وقود', 'تاكسي', 'أوبر', 'اوبر', 'كريم', 'مترو', 'مواصلات', 'سواق', 'uber', 'careem', 'fuel', 'taxi', 'metro']],
  ['health', ['صيدلية', 'دوا', 'دكتور', 'مستشفى', 'تحاليل', 'عيادة', 'pharmacy', 'hospital', 'clinic', 'lab']],
  ['food', ['مطعم', 'أكل', 'اكل', 'قهوة', 'كافيه', 'سوبر', 'ماركت', 'بقالة', 'خضار', 'فرن', 'مخبز', 'لحمة', 'فراخ', 'restaurant', 'cafe', 'market', 'food', 'supermarket']],
  ['clothes', ['ملابس', 'هدوم', 'جزمة', 'حذاء', 'clothes', 'shoes', 'zara', 'h&m']],
  ['fun', ['سينما', 'لعبة', 'ترفيه', 'cinema', 'game', 'netflix', 'spotify']],
  ['education', ['كتب', 'كورس', 'دورة', 'مدرسة', 'جامعة', 'course', 'book', 'udemy']],
  ['shopping', ['مشتريات', 'أمازون', 'امازون', 'amazon', 'noon', 'shop', 'store']],
  ['debts', ['قسط', 'أقساط', 'اقساط', 'دين', 'قرض', 'loan', 'installment']]
];
function guessCat(text) {
  const t = String(text || '').toLowerCase();
  if (!t) return 'other';
  for (const [id, words] of CAT_HINTS) {
    if (words.some(w => t.includes(w))) return id;
  }
  return 'other';
}

function guessMapping(header) {
  const h = header.map(x => normDigits(x).toLowerCase());
  const find = (words, exclude) => h.findIndex((c, i) => words.some(w => c.includes(w)) && (!exclude || !exclude.some(w => c.includes(w))));
  return {
    date: find(['date', 'تاريخ', 'يوم']),
    amount: find(['amount', 'مبلغ', 'قيمة', 'قيمه', 'debit', 'credit', 'مدين', 'دائن']),
    type: find(['type', 'نوع', 'dr/cr']),
    cat: find(['category', 'بند', 'تصنيف']),
    note: find(['description', 'details', 'بيان', 'وصف', 'تفاصيل', 'ملاحظة', 'ملاحظه', 'note', 'merchant'])
  };
}

let csvState = null;

function importCSV() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.csv,text/csv,.txt,text/plain';
  input.onchange = () => {
    const file = input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const rows = parseCSVText(String(reader.result));
        if (rows.length < 2) { toast('الملف فاضي أو مش CSV'); return; }
        const head = rows[0];
        const looksHeader = head.filter(c => !c).length < head.length && !head.some(c => parseDateAny(c) && !isNaN(parseAmountAny(c)));
        const header = looksHeader ? head : head.map((_, i) => 'عمود ' + (i + 1));
        const body = looksHeader ? rows.slice(1) : rows;
        csvState = { header, body, map: guessMapping(header) };
        if (csvState.map.date < 0) csvState.map.date = 0;
        if (csvState.map.amount < 0) csvState.map.amount = Math.min(1, header.length - 1);
        renderCsvSheet();
      } catch (e) { toast('مش قادر أقرأ الملف'); }
    };
    reader.readAsText(file, 'utf-8');
  };
  input.click();
}

function csvParsedRows() {
  if (!csvState) return [];
  const { body, map } = csvState;
  const out = [];
  for (const r of body) {
    const date = parseDateAny(r[map.date]);
    let amount = parseAmountAny(r[map.amount]);
    const typeCell = map.type >= 0 ? normDigits(r[map.type] || '').toLowerCase() : '';
    const note = map.note >= 0 ? String(r[map.note] || '').slice(0, 60) : '';
    let type = 'expense';
    if (/دخل|إيداع|ايداع|credit|income|deposit/.test(typeCell)) type = 'income';
    if (!isFinite(amount) || amount === 0) { out.push({ bad: true, raw: r }); continue; }
    if (amount < 0) { amount = Math.abs(amount); if (type !== 'income') type = 'expense'; }
    if (!date) { out.push({ bad: true, raw: r }); continue; }
    if (date > todayStr()) { out.push({ bad: true, raw: r }); continue; }
    let cat = map.cat >= 0 ? (EXPENSE_CATS.find(c => c.name === String(r[map.cat] || '').trim()) || {}).id : null;
    if (!cat) cat = type === 'income' ? 'otherin' : guessCat(note || (r.join(' ')));
    out.push({ bad: false, date, amount: round2(amount), type, cat, note });
  }
  return out;
}

function renderCsvSheet() {
  if (!csvState) return;
  const parsed = csvParsedRows();
  const good = parsed.filter(x => !x.bad);
  const bad = parsed.length - good.length;
  const dupes = good.filter(x => state.tx.some(t => t.date === x.date && Math.abs(Number(t.amount) - x.amount) < 0.01 && t.type === x.type));
  const fresh = good.length - dupes.length;
  const totalExp = good.filter(x => x.type === 'expense').reduce((a, x) => a + x.amount, 0);
  const totalInc = good.filter(x => x.type === 'income').reduce((a, x) => a + x.amount, 0);
  const colOpts = (sel) => `<option value="-1">— بدون —</option>` +
    csvState.header.map((h, i) => `<option value="${i}" ${sel === i ? 'selected' : ''}>${esc(h || 'عمود ' + (i + 1))}</option>`).join('');
  const preview = good.slice(0, 5);
  openSheet(`${sheetHeader('استيراد كشف حساب', csvState.body.length + ' صف في الملف · ' + csvState.header.length + ' عمود')}
    <div class="csv-map">
      <div class="field"><label>عمود التاريخ</label><select class="input" data-act="csv-map" data-field="date">${colOpts(csvState.map.date)}</select></div>
      <div class="field"><label>عمود المبلغ</label><select class="input" data-act="csv-map" data-field="amount">${colOpts(csvState.map.amount)}</select></div>
      <div class="field"><label>عمود النوع (اختياري)</label><select class="input" data-act="csv-map" data-field="type">${colOpts(csvState.map.type)}</select></div>
      <div class="field"><label>عمود البيان / الملاحظة</label><select class="input" data-act="csv-map" data-field="note">${colOpts(csvState.map.note)}</select></div>
      <div class="field"><label>عمود البند (اختياري)</label><select class="input" data-act="csv-map" data-field="cat">${colOpts(csvState.map.cat)}</select></div>
    </div>
    <div class="card pad" style="margin:6px 0 12px">
      <div class="row" style="justify-content:space-between"><span class="small" style="font-weight:700">جاهز للاستيراد</span><span class="small tnum">${pl(fresh, 'عملية', 'عمليتين', 'عمليات', 'عملية')}</span></div>
      <div class="tiny muted" style="margin-top:6px">مصروف ${money(totalExp)}${totalInc ? ' · دخل ' + money(totalInc) : ''}${bad ? ' · ' + bad + ' صف هيتخطى (تاريخ أو مبلغ غير صالح)' : ''}${dupes.length ? ' · ' + dupes.length + ' مكرر موجود بالفعل' : ''}</div>
    </div>
    ${preview.length ? `<div class="csv-preview">${preview.map(x => `<div class="csv-row">
        <span class="avatar" style="background:${(CAT[x.cat] || CAT.other).color}1A">${ic((CAT[x.cat] || CAT.other).icon)}</span>
        <div class="grow"><b>${esc(x.note || (CAT[x.cat] || CAT.other).name)}</b><div class="tiny muted">${dayLabel(x.date)} · ${(CAT[x.cat] || CAT.other).name}</div></div>
        <span class="tnum ${x.type === 'income' ? 'tone-good' : ''}" style="font-weight:800;font-size:12.5px">${x.type === 'income' ? '+' : '−'}${num(x.amount)}</span>
      </div>`).join('')}</div>` : ''}
    <div class="sheet-actions">
      <button class="btn ghost" data-act="close-sheet">إلغاء</button>
      <button class="btn" data-act="csv-import" ${fresh ? '' : 'disabled'}>استورد ${pl(fresh, 'عملية', 'عمليتين', 'عمليات', 'عملية')}</button>
    </div>`);
}

function runCsvImport() {
  const parsed = csvParsedRows().filter(x => !x.bad);
  if (!parsed.length) { toast('مفيش صفوف صالحة'); return; }
  let added = 0, skipped = 0;
  for (const x of parsed) {
    const dup = state.tx.some(t => t.date === x.date && Math.abs(Number(t.amount) - x.amount) < 0.01 && t.type === x.type);
    if (dup) { skipped++; continue; }
    state.tx.push({ id: uid(), type: x.type, amount: x.amount, cat: x.cat, date: x.date, note: x.note, method: 'cash', src: 'csv', createdAt: Date.now() + added });
    added++;
  }
  save();
  closeSheet();
  render();
  toast('تم استيراد ' + pl(added, 'عملية', 'عمليتين', 'عمليات', 'عملية') + (skipped ? ' وتخطي ' + skipped + ' مكرر' : ''));
}

/* ============================ الديون والسلف ============================ */
let debtForm = { dir: 'to_me', person: '', amount: '', note: '' };
let debtShowHistory = false;

function debtsList() { if (!Array.isArray(state.debts)) state.debts = []; return state.debts; }
function openDebts() { return debtsList().filter(d => d.open); }
function debtTotals() {
  const open = openDebts();
  return {
    toMe: open.filter(d => d.dir === 'to_me').reduce((a, d) => a + (Number(d.amount) || 0), 0),
    byMe: open.filter(d => d.dir === 'by_me').reduce((a, d) => a + (Number(d.amount) || 0), 0),
    count: open.length
  };
}

function debtsCardHTML() {
  const t = debtTotals();
  if (!t.count) return '';
  return `<button class="card pad" data-act="debts" style="display:block;width:100%;text-align:right;cursor:pointer">
    <div class="row" style="justify-content:space-between;align-items:center">
      <span class="tiny muted" style="font-weight:700">ديون وسلف</span>
      <span class="tiny muted">${t.count} ${t.count > 1 ? 'ديون مفتوحة' : 'دين مفتوح'} · اضغط للإدارة</span>
    </div>
    <div class="row" style="gap:8px;margin-top:9px">
      <span style="flex:1;background:rgba(14,124,102,.08);border-radius:11px;padding:8px 10px"><span class="tiny muted">ليك</span><br><b class="tnum" style="color:var(--ok);font-size:15px">${money(t.toMe)}</b></span>
      <span style="flex:1;background:rgba(220,38,38,.07);border-radius:11px;padding:8px 10px"><span class="tiny muted">عليك</span><br><b class="tnum" style="color:var(--danger);font-size:15px">${money(t.byMe)}</b></span>
    </div>
  </button>`;
}

function debtRowHTML(d) {
  const toMe = d.dir === 'to_me';
  return `<div class="csv-row" style="align-items:center">
    <span class="avatar" style="background:${toMe ? 'rgba(14,124,102,.12)' : 'rgba(220,38,38,.10)'};font-weight:800">${esc((d.person || '؟').trim().charAt(0))}</span>
    <div class="grow"><b>${esc(d.person)}</b><div class="tiny muted">${toMe ? 'لك عنده' : 'عليك له'}${d.note ? ' · ' + esc(d.note) : ''} · ${dayLabel(d.open ? ymd(new Date(d.createdAt)) : (d.settledAt ? ymd(new Date(d.settledAt)) : ymd(new Date(d.createdAt))))}</div></div>
    <span class="tnum" style="font-weight:800;font-size:13px;color:${toMe ? 'var(--ok)' : 'var(--danger)'}">${money(d.amount)}</span>
    ${d.open ? `<button class="btn ghost" data-act="settle-debt" data-id="${d.id}" style="padding:6px 10px;font-size:12px">اتسوّى</button>
    <button class="link" data-act="del-debt" data-id="${d.id}" style="color:var(--danger);font-size:12px">حذف</button>` : '<span class="tiny muted">تمت</span>'}
  </div>`;
}

function openDebtsSheet() {
  const open = openDebts().slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  const hist = debtsList().filter(d => !d.open).sort((a, b) => (b.settledAt || 0) - (a.settledAt || 0));
  const t = debtTotals();
  openSheet(`${sheetHeader('الديون والسلف', t.count ? 'ليك ' + money(t.toMe) + ' · عليك ' + money(t.byMe) : 'سجّل اللي ليك واللي عليك')}
    <div class="seg" role="group" aria-label="اتجاه الدين">
      <button class="inc" data-act="debt-dir" data-v="to_me" aria-pressed="${debtForm.dir === 'to_me'}">لي (هيرجعهولي)</button>
      <button class="exp" data-act="debt-dir" data-v="by_me" aria-pressed="${debtForm.dir === 'by_me'}">علي (لازم أرجعه)</button>
    </div>
    <div class="field"><label>مين؟</label><input id="debtPerson" class="input" data-autofocus maxlength="40" placeholder="مثال: أحمد" autocomplete="off" value="${esc(debtForm.person)}"></div>
    <div class="field"><label>المبلغ</label><input id="debtAmount" class="input" inputmode="decimal" placeholder="0" autocomplete="off" value="${esc(debtForm.amount)}"></div>
    <div class="field"><label>ملاحظة (اختياري)</label><input id="debtNote" class="input" maxlength="80" placeholder="مثال: سلفة آخر الشهر" autocomplete="off" value="${esc(debtForm.note)}"></div>
    <button class="btn" data-act="save-debt" style="width:100%;margin-bottom:14px">سجّل الدين</button>
    ${open.length ? `<div class="tiny muted" style="font-weight:700;margin:0 2px 8px">مفتوحة (${open.length})</div><div class="csv-preview">${open.map(debtRowHTML).join('')}</div>`
      : `<div class="empty" style="padding:14px 6px"><h3 style="font-size:15px">مفيش ديون مفتوحة</h3><p>لو ليك فلوس عند حد أو عليك لحد، سجّلها هنا عشان متتنساش.</p></div>`}
    ${hist.length ? `<button class="link" data-act="debt-history" style="margin-top:10px">${debtShowHistory ? 'إخفاء' : 'عرض'} المسوّاة (${hist.length})</button>
      ${debtShowHistory ? `<div class="csv-preview" style="opacity:.75">${hist.map(debtRowHTML).join('')}</div>` : ''}` : ''}
    <div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">تمام</button></div>`);
}

function syncDebtFields() {
  const p = document.getElementById('debtPerson');
  const a = document.getElementById('debtAmount');
  const n = document.getElementById('debtNote');
  if (p) debtForm.person = p.value;
  if (a) debtForm.amount = a.value;
  if (n) debtForm.note = n.value;
}

function saveDebtFromSheet() {
  syncDebtFields();
  const personEl = document.getElementById('debtPerson');
  const amountEl = document.getElementById('debtAmount');
  const person = String(debtForm.person || '').trim();
  if (!person) { toast('اكتب اسم الشخص'); if (personEl) personEl.focus(); return; }
  let amount = round2(evalAmount((amountEl && amountEl.value) || ''));
  if (!isFinite(amount)) amount = round2(parseFloat(String(normDigits((amountEl && amountEl.value) || '')).replace(',', '.')));
  if (!amount || amount <= 0) { toast('اكتب مبلغ صحيح أكبر من صفر'); if (amountEl) amountEl.focus(); return; }
  if (amount > 100000000) { toast('المبلغ كبير جدًا'); return; }
  debtsList().push({ id: uid(), person: person.slice(0, 40), amount, dir: debtForm.dir, note: String(debtForm.note || '').trim().slice(0, 80), open: true, createdAt: Date.now() });
  debtForm = { dir: debtForm.dir, person: '', amount: '', note: '' };
  vibrate(); save(); render(); openDebtsSheet();
  toast(debtForm.dir === 'to_me' ? 'اتسجل: ليك عند ' + person : 'اتسجل: عليك لـ ' + person);
}

function settleDebt(id) {
  const d = debtsList().find(x => x.id === id);
  if (!d || !d.open) return;
  d.open = false; d.settledAt = Date.now();
  const toMe = d.dir === 'to_me';
  state.tx.push({ id: uid(), type: toMe ? 'income' : 'expense', amount: Number(d.amount) || 0, cat: toMe ? 'otherin' : 'debts', date: todayStr(), note: (toMe ? 'تحصيل دين من ' : 'سداد دين لـ ') + d.person, method: 'cash', src: 'debt', createdAt: Date.now() });
  vibrate(); save(); render(); openDebtsSheet();
  toast(toMe ? 'تم التحصيل وتسجيله كدخل' : 'تم السداد وتسجيله كمصروف');
}

function deleteDebt(id) {
  const d = debtsList().find(x => x.id === id);
  state.debts = debtsList().filter(x => x.id !== id);
  save(); render(); openDebtsSheet();
  toast('اتحذف الدين' + (d ? ' (' + esc(d.person) + ')' : ''));
}

/* ============================ نظرة السنة ============================ */
function yearSectionHTML() {
  const y = Number(month.slice(0, 4));
  const curKey = monthKey();
  const vals = [];
  for (let m = 1; m <= 12; m++) {
    const k = y + '-' + String(m).padStart(2, '0');
    const open = k <= curKey;
    const v = open ? totals(k).exp : 0;
    vals.push({ k, m, v, open });
  }
  const max = Math.max.apply(null, vals.map(x => x.v).concat([1]));
  const totalY = vals.reduce((a, x) => a + x.v, 0);
  const busiest = vals.filter(x => x.v > 0).sort((a, b) => b.v - a.v)[0];
  const cols = vals.map(x => {
    const h = x.v > 0 ? Math.max(Math.round((x.v / max) * 96), 6) : 3;
    const cur = x.k === month;
    return `<button class="year-col" data-act="${x.open ? 'jump-month' : 'noop'}" data-key="${x.k}" ${x.open ? '' : 'disabled'} style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;cursor:${x.open ? 'pointer' : 'default'}" aria-label="${monthLabel(x.k)}${x.v ? ' — ' + money(x.v) : ''}">
      <span class="tiny ${x.v ? 'muted' : ''}" style="font-size:9px;${x.v ? '' : 'opacity:.35'}">${x.v ? shortMoney(x.v) : '·'}</span>
      <span style="width:70%;max-width:22px;height:${h}px;border-radius:5px;background:${cur ? 'var(--brand, #0E7C66)' : 'rgba(14,124,102,.30)'};${x.v ? '' : 'background:var(--bg-2)'}"></span>
      <span class="tiny" style="font-size:9.5px;${cur ? 'font-weight:800' : 'opacity:.6'}">${MONTHS_AR[x.m - 1].slice(0, 4)}</span>
    </button>`;
  }).join('');
  return `<div class="section"><div class="section-head"><h2>نظرة السنة ${y}</h2><span class="tiny muted">إجمالي ${shortMoney(totalY)}</span></div>
    <div class="card pad">
      <div style="display:flex;gap:4px;align-items:flex-end">${cols}</div>
      ${busiest ? `<div class="tiny muted" style="margin-top:10px">أعلى شهر صرفًا: ${MONTHS_AR[busiest.m - 1]} (${money(busiest.v)}) · اضغط على أي شهر للانتقال له</div>` : `<div class="tiny muted" style="margin-top:10px">سجّل عمليات عشان تشوف توزيع سنتك هنا.</div>`}
    </div></div>`;
}

/* ============================ حقن الواجهة والأحداث ============================ */
const _renderCore7 = render;
render = function () {
  _renderCore7();
  try {
    const root = document.getElementById('view');
    if (!root) return;
    if (view === 'home') {
      const dc = debtsCardHTML();
      if (dc) {
        const wk = root.querySelector('.wk');
        const daily = root.querySelector('.daily-card');
        const anchor = (wk && wk.closest('.section')) || (daily && daily.closest('.section')) || root.querySelector('.section');
        if (anchor) anchor.insertAdjacentHTML('afterend', '<div class="section">' + dc + '</div>');
      }
    } else if (view === 'reports') {
      const main = root.querySelector('main.page') || root;
      main.insertAdjacentHTML('beforeend', yearSectionHTML());
    }
  } catch (e) { console.error('extras7', e); }
};

const _insightsCore7 = insightsFor;
insightsFor = function (key) {
  const out = _insightsCore7(key);
  try {
    if (key === monthKey()) {
      const t = debtTotals();
      if (t.byMe > 0) out.push({ tone: 'warn', icon: 'debts', title: 'عليك ديون مفتوحة', text: `عليك <b>${money(t.byMe)}</b> لناس. سدادها أولى من أي ادخار أو صرف زيادة.` });
      else if (t.toMe > 0) out.push({ tone: 'good', icon: 'debts', title: 'ليك فلوس عند الناس', text: `ليك <b>${money(t.toMe)}</b> مفتوحة عند ناس. فكّرهم بيها بلطف، متتنساش.` });
    }
  } catch (e) {}
  return out;
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  switch (act) {
    case 'debts': debtForm = { dir: 'to_me', person: '', amount: '', note: '' }; openDebtsSheet(); break;
    case 'debt-dir': syncDebtFields(); debtForm.dir = el.dataset.v === 'by_me' ? 'by_me' : 'to_me'; openDebtsSheet(); break;
    case 'save-debt': saveDebtFromSheet(); break;
    case 'settle-debt': settleDebt(el.dataset.id); break;
    case 'del-debt': deleteDebt(el.dataset.id); break;
    case 'debt-history': debtShowHistory = !debtShowHistory; openDebtsSheet(); break;
    case 'jump-month': {
      const k = el.dataset.key;
      if (k && k <= monthKey()) { month = k; txnFilter.month = k; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
      break;
    }
    default: return;
  }
});

/* ============================ الأقساط ============================ */
let planForm = { title: '', total: '', months: '' };

function plansList() { if (!Array.isArray(state.installments)) state.installments = []; return state.installments; }
function planPaidCount(p) { return state.tx.filter(t => t.planId === p.id).length; }
function planDone(p) { return planPaidCount(p) >= (Number(p.months) || 1); }
function activePlans() { return plansList().filter(p => !planDone(p)); }
function planPaidThisMonth(p) { const mk = monthKey(); return state.tx.some(t => t.planId === p.id && monthOf(t.date) === mk); }
function planRemaining(p) { return Math.max((Number(p.months) || 1) - planPaidCount(p), 0) * (Number(p.perMonth) || 0); }

function plansCardHTML() {
  const act = activePlans();
  if (!act.length) return '';
  const dueThisMonth = act.filter(p => !planPaidThisMonth(p));
  const dueTotal = dueThisMonth.reduce((a, p) => a + (Number(p.perMonth) || 0), 0);
  const remainAll = act.reduce((a, p) => a + planRemaining(p), 0);
  return `<button class="card pad" data-act="plans" style="display:block;width:100%;text-align:right;cursor:pointer">
    <div class="row" style="justify-content:space-between;align-items:center">
      <span class="tiny muted" style="font-weight:700">أقساط</span>
      <span class="tiny muted">${act.length} ${act.length > 1 ? 'خطط شغالة' : 'خطة شغالة'} · اضغط للإدارة</span>
    </div>
    <div class="row" style="gap:8px;margin-top:9px">
      <span style="flex:1;background:rgba(139,92,246,.08);border-radius:11px;padding:8px 10px"><span class="tiny muted">مستحق الشهر ده</span><br><b class="tnum" style="color:#7C3AED;font-size:15px">${money(dueTotal)}</b></span>
      <span style="flex:1;background:var(--bg-2);border-radius:11px;padding:8px 10px"><span class="tiny muted">إجمالي الفاضل</span><br><b class="tnum" style="font-size:15px">${money(remainAll)}</b></span>
    </div>
  </button>`;
}

function planRowHTML(p) {
  const paid = planPaidCount(p);
  const months = Number(p.months) || 1;
  const done = paid >= months;
  const pctW = clamp((paid / months) * 100, 0, 100);
  const thisMonth = planPaidThisMonth(p);
  return `<div class="csv-row" style="align-items:center;${done ? 'opacity:.65' : ''}">
    <span class="avatar" style="background:rgba(139,92,246,.12)">${ic('debts')}</span>
    <div class="grow"><b>${esc(p.title)}</b>
      <div class="tiny muted">${money(p.perMonth)} × ${pl(months, 'شهر', 'شهرين', 'شهور', 'شهر')} · فاضل ${money(planRemaining(p))}</div>
      <div class="progress" style="height:5px;margin-top:5px;max-width:170px"><i style="width:${pctW}%;background:#7C3AED"></i></div>
      <div class="tiny muted" style="margin-top:3px">${paid} من ${months} قسط${done ? ' · اكتمل' : ''}</div>
    </div>
    ${done ? '<span class="tiny" style="color:var(--ok);font-weight:800">خلصت</span>'
      : thisMonth ? '<span class="tiny muted">اتسجل الشهر ده</span>'
      : `<button class="btn ghost" data-act="pay-plan" data-id="${p.id}" style="padding:6px 10px;font-size:12px">سجّل قسط</button>`}
    <button class="link" data-act="del-plan" data-id="${p.id}" style="color:var(--danger);font-size:12px">حذف</button>
  </div>`;
}

function syncPlanFields() {
  const t = document.getElementById('planTitle');
  const a = document.getElementById('planTotal');
  const m = document.getElementById('planMonths');
  if (t) planForm.title = t.value;
  if (a) planForm.total = a.value;
  if (m) planForm.months = m.value;
}

function openPlansSheet() {
  const act = activePlans();
  const donePlans = plansList().filter(p => planDone(p));
  const totalV = round2(evalAmount(planForm.total)) || 0;
  const monthsV = parseInt(normDigits(planForm.months), 10) || 0;
  const per = totalV > 0 && monthsV > 0 ? round2(totalV / monthsV) : 0;
  openSheet(`${sheetHeader('الأقساط', act.length ? act.length + (act.length > 1 ? ' خطط شغالة' : ' خطة شغالة') : 'قسّط أي شراء كبير وتابع أقساطه هنا')}
    <div class="field"><label>اسم القسط</label><input id="planTitle" class="input" data-autofocus maxlength="40" placeholder="مثال: موبايل جديد" autocomplete="off" value="${esc(planForm.title)}"></div>
    <div class="row" style="gap:8px">
      <div class="field" style="flex:1"><label>إجمالي المبلغ</label><input id="planTotal" class="input" inputmode="decimal" placeholder="0" autocomplete="off" value="${esc(planForm.total)}"></div>
      <div class="field" style="flex:1"><label>عدد الشهور</label><input id="planMonths" class="input" inputmode="numeric" placeholder="12" autocomplete="off" value="${esc(planForm.months)}"></div>
    </div>
    <div class="tiny muted" id="planPer" style="margin:-4px 2px 12px">${per > 0 ? 'القسط الشهري: ' + money(per) + ' — يتسجل من أول الشهر الجاري' : 'اكتب المبلغ والشهور وهنحسب القسط الشهري'}</div>
    <button class="btn" data-act="save-plan" style="width:100%;margin-bottom:14px">ابدأ خطة التقسيط</button>
    ${act.length ? `<div class="tiny muted" style="font-weight:700;margin:0 2px 8px">شغالة (${act.length})</div><div class="csv-preview">${act.map(planRowHTML).join('')}</div>`
      : `<div class="empty" style="padding:14px 6px"><h3 style="font-size:15px">مفيش أقساط شغالة</h3><p>أي شراء بالتقسيط سجّله هنا، وكل شهر سجّل القسط بضغطة وهو يتحسب في مصاريفك.</p></div>`}
    ${donePlans.length ? `<div class="tiny muted" style="font-weight:700;margin:12px 2px 8px">مكتملة (${donePlans.length})</div><div class="csv-preview">${donePlans.map(planRowHTML).join('')}</div>` : ''}
    <div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">تمام</button></div>`);
}

function savePlanFromSheet() {
  syncPlanFields();
  const title = String(planForm.title || '').trim();
  if (!title) { toast('اكتب اسم القسط'); const el = document.getElementById('planTitle'); if (el) el.focus(); return; }
  let total = round2(evalAmount(planForm.total));
  if (!isFinite(total)) total = round2(parseFloat(String(normDigits(planForm.total)).replace(',', '.')));
  if (!total || total <= 0) { toast('اكتب إجمالي مبلغ صحيح'); return; }
  if (total > 100000000) { toast('المبلغ كبير جدًا'); return; }
  const months = parseInt(normDigits(planForm.months), 10);
  if (!months || months < 1 || months > 120) { toast('عدد الشهور من 1 لـ 120'); return; }
  const perMonth = round2(total / months);
  plansList().push({ id: uid(), title: title.slice(0, 40), total, months, perMonth, cat: 'debts', startKey: monthKey(), createdAt: Date.now() });
  planForm = { title: '', total: '', months: '' };
  vibrate(); save(); render(); openPlansSheet();
  toast('بدأت خطة ' + title + ' — قسط شهري ' + money(perMonth));
}

function payPlan(id) {
  const p = plansList().find(x => x.id === id);
  if (!p || planDone(p) || planPaidThisMonth(p)) return;
  const n = planPaidCount(p) + 1;
  state.tx.push({ id: uid(), type: 'expense', amount: Number(p.perMonth) || 0, cat: 'debts', date: todayStr(), note: 'قسط ' + n + ' — ' + p.title, method: 'cash', planId: p.id, createdAt: Date.now() });
  vibrate(); save(); render(); openPlansSheet();
  toast(n >= (Number(p.months) || 1) ? 'آخر قسط في ' + p.title + ' — خلصت!' : 'اتسجل قسط ' + n + ' من ' + (Number(p.months) || 1));
}

function deletePlan(id) {
  const p = plansList().find(x => x.id === id);
  state.installments = plansList().filter(x => x.id !== id);
  save(); render(); openPlansSheet();
  toast('اتحذف القسط' + (p ? ' (' + esc(p.title) + ')' : '') + ' — العمليات المسجلة فضلت زي ما هي');
}

/* ============================ اقتراحات الملاحظات ============================ */
const _renderTxSheetCore8 = renderTxSheet;
renderTxSheet = function () {
  _renderTxSheetCore8();
  try { injectNoteChips(); } catch (e) { console.error('noteChips', e); }
};

function injectNoteChips() {
  const noteInput = document.getElementById('fNote');
  if (!noteInput || typeof sheetForm === 'undefined' || !sheetForm || sheetForm.editing) return;
  const wrap = noteInput.closest('.field');
  if (!wrap) return;
  const old = document.getElementById('noteChips');
  if (old) old.remove();
  const since = addMonths(monthKey(), -3) + '-01';
  const freq = {};
  state.tx.forEach(t => {
    if (t.type !== sheetForm.type || t.cat !== sheetForm.cat || !t.note || !t.date || t.date < since) return;
    const n = String(t.note).trim();
    if (n.length < 2) return;
    freq[n] = (freq[n] || 0) + 1;
  });
  const top = Object.keys(freq).sort((a, b) => freq[b] - freq[a]).slice(0, 5);
  if (!top.length) return;
  const div = document.createElement('div');
  div.id = 'noteChips';
  div.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin-top:8px';
  div.innerHTML = top.map(n => `<button type="button" data-act="note-chip" data-v="${esc(n)}" style="padding:5px 10px;border-radius:999px;background:var(--bg-2);font-size:11.5px;font-weight:700;color:var(--muted)">${esc(n)}${freq[n] > 1 ? ' ×' + freq[n] : ''}</button>`).join('');
  wrap.appendChild(div);
}

/* ============================ حقن الجولة 8 ============================ */
const _renderCore8 = render;
render = function () {
  _renderCore8();
  try {
    if (view !== 'home') return;
    const root = document.getElementById('view');
    if (!root) return;
    const pc = plansCardHTML();
    if (!pc) return;
    const debtBtn = root.querySelector('[data-act="debts"]');
    const wk = root.querySelector('.wk');
    const anchor = (debtBtn && debtBtn.closest('.section')) || (wk && wk.closest('.section')) || root.querySelector('.section');
    if (anchor) anchor.insertAdjacentHTML('afterend', '<div class="section">' + pc + '</div>');
  } catch (e) { console.error('extras8', e); }
};

const _insightsCore8 = insightsFor;
insightsFor = function (key) {
  const out = _insightsCore8(key);
  try {
    if (key === monthKey()) {
      const act = activePlans();
      if (act.length) {
        const remain = act.reduce((a, p) => a + planRemaining(p), 0);
        const dueM = act.filter(p => !planPaidThisMonth(p)).reduce((a, p) => a + (Number(p.perMonth) || 0), 0);
        if (dueM > 0) out.push({ tone: 'warn', icon: 'debts', title: 'عندك أقساط مستحقة الشهر ده', text: `فاضل أقساط بـ <b>${money(dueM)}</b> الشهر ده${act.length > 1 ? ' في ' + act.length + ' خطط' : ''}. سجّلها من كارت الأقساط في الرئيسية.` });
        else if (remain > 0) out.push({ tone: 'good', icon: 'target', title: 'أقساطك مسجلة الشهر ده', text: `برافو، كل أقساط الشهر اتسجلت. إجمالي الفاضل من الأقساط <b>${money(remain)}</b>.` });
      }
    }
  } catch (e) {}
  return out;
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  switch (el.dataset.act) {
    case 'plans': planForm = { title: '', total: '', months: '' }; openPlansSheet(); break;
    case 'save-plan': savePlanFromSheet(); break;
    case 'pay-plan': payPlan(el.dataset.id); break;
    case 'del-plan': deletePlan(el.dataset.id); break;
    case 'note-chip': {
      const inp = document.getElementById('fNote');
      if (inp) { inp.value = el.dataset.v || ''; inp.focus(); }
      break;
    }
    default: return;
  }
});

document.addEventListener('input', (e) => {
  if (!e.target || (e.target.id !== 'planTotal' && e.target.id !== 'planMonths')) return;
  const t = document.getElementById('planTotal');
  const m = document.getElementById('planMonths');
  const hint = document.getElementById('planPer');
  if (!t || !m || !hint) return;
  const totalV = round2(evalAmount(t.value)) || 0;
  const monthsV = parseInt(normDigits(m.value), 10) || 0;
  hint.textContent = totalV > 0 && monthsV > 0 ? 'القسط الشهري: ' + money(round2(totalV / monthsV)) + ' — يتسجل من أول الشهر الجاري' : 'اكتب المبلغ والشهور وهنحسب القسط الشهري';
});

/* ============================ قفل التطبيق برقم سري ============================ */
let pinEntry = '';
let pinUnlocked = false;
let appBooted = false;

function pinStoredRaw() {
  try {
    const raw = museLS.getItem('masareefy.v1');
    if (!raw) return false;
    const d = JSON.parse(raw);
    return !!(d.settings && d.settings.pinHash);
  } catch (e) { return false; }
}
function pinSet() { return !!(state.settings && state.settings.pinHash); }

async function pinHash(pin, salt) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pin));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}
function pinSalt() { return Array.from(crypto.getRandomValues(new Uint8Array(8))).map(b => b.toString(16).padStart(2, '0')).join(''); }

function pinLockHTML() {
  return `<div id="pinLock" style="position:fixed;inset:0;z-index:9999;background:linear-gradient(170deg,#0B3B34,#0A2F2A);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;color:#fff">
    <div style="width:64px;height:64px;border-radius:20px;background:rgba(255,255,255,.1);display:grid;place-items:center;margin-bottom:14px">${ic('wallet')}</div>
    <div style="font-size:20px;font-weight:800;margin-bottom:4px">مصاريفي</div>
    <div class="small" style="opacity:.75;margin-bottom:22px">اكتب الرقم السري (٤ أرقام) عشان تفتح</div>
    <div id="pinDots" style="display:flex;gap:12px;margin-bottom:26px;direction:ltr">${[0, 1, 2, 3].map(() => '<span class="pin-dot" style="width:13px;height:13px;border-radius:50%;border:2px solid rgba(255,255,255,.55);display:block"></span>').join('')}</div>
    <div id="pinPad" style="display:grid;grid-template-columns:repeat(3,72px);gap:12px;direction:ltr">
      ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-act="pk" data-v="${n}" style="width:72px;height:56px;border-radius:16px;background:rgba(255,255,255,.09);color:#fff;font-size:20px;font-weight:800">${n}</button>`).join('')}
      <button data-act="pk-forgot" style="width:72px;height:56px;border-radius:16px;color:rgba(255,255,255,.6);font-size:11px">نسيته؟</button>
      <button data-act="pk" data-v="0" style="width:72px;height:56px;border-radius:16px;background:rgba(255,255,255,.09);color:#fff;font-size:20px;font-weight:800">0</button>
      <button data-act="pk-del" aria-label="مسح" style="width:72px;height:56px;border-radius:16px;background:rgba(255,255,255,.09);color:#fff;font-size:17px">⌫</button>
    </div>
    <div id="pinErr" style="min-height:22px;margin-top:16px;font-size:13px;color:#FCA5A5;font-weight:700"></div>
  </div>`;
}

function pinDotsUpdate() {
  const dots = document.querySelectorAll('#pinDots .pin-dot');
  dots.forEach((d, i) => {
    const on = i < pinEntry.length;
    d.style.background = on ? '#fff' : 'transparent';
    d.style.borderColor = on ? '#fff' : 'rgba(255,255,255,.55)';
  });
}

function showPinLock() {
  if (document.getElementById('pinLock')) return;
  document.body.insertAdjacentHTML('beforeend', pinLockHTML());
  document.body.style.overflow = 'hidden';
  pinEntry = '';
  pinDotsUpdate();
}
function hidePinLock() {
  const el = document.getElementById('pinLock');
  if (el) el.remove();
  document.body.style.overflow = '';
}

async function pinTryUnlock() {
  const err = document.getElementById('pinErr');
  try {
    const raw = JSON.parse(museLS.getItem('masareefy.v1') || '{}');
    const h = await pinHash(pinEntry, raw.settings.pinSalt);
    if (h === raw.settings.pinHash) {
      pinUnlocked = true;
      pinEntry = '';
      hidePinLock();
      if (!appBooted) { appBooted = true; _initCore9(); }
    } else {
      pinEntry = '';
      pinDotsUpdate();
      if (err) err.textContent = 'رقم غلط، حاول تاني';
      const lock = document.getElementById('pinLock');
      if (lock) { lock.style.animation = 'none'; lock.offsetHeight; lock.style.animation = 'pinShake .35s'; }
    }
  } catch (e) {
    if (err) err.textContent = 'حصلت مشكلة، جرّب تاني';
    pinEntry = ''; pinDotsUpdate();
  }
}

function openPinSetSheet() {
  const has = pinSet();
  openSheet(`${sheetHeader(has ? 'تغيير الرقم السري' : 'قفل التطبيق برقم سري', '٤ أرقام — يطلبه كل مرة تفتح التطبيق')}
    ${has ? `<div class="field"><label>الرقم الحالي</label><input id="pinCur" class="input" type="password" inputmode="numeric" maxlength="4" autocomplete="off" data-autofocus></div>` : ''}
    <div class="field"><label>الرقم الجديد</label><input id="pinNew1" class="input" type="password" inputmode="numeric" maxlength="4" autocomplete="off" ${has ? '' : 'data-autofocus'}></div>
    <div class="field"><label>تأكيد الرقم الجديد</label><input id="pinNew2" class="input" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></div>
    <div class="tiny muted" style="margin:0 2px 12px">الرقم بيتحفظ مشفر على جهازك بس. لو نسيته مفيش طريقة استرجاع غير مسح بيانات التطبيق.</div>
    <button class="btn" data-act="pin-save" style="width:100%">${has ? 'غيّر الرقم' : 'فعّل القفل'}</button>
    <div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">إلغاء</button></div>`);
}

async function savePinFromSheet() {
  const cur = (document.getElementById('pinCur') || {}).value;
  const p1 = String(normDigits((document.getElementById('pinNew1') || {}).value || '')).trim();
  const p2 = String(normDigits((document.getElementById('pinNew2') || {}).value || '')).trim();
  if (pinSet()) {
    const h = await pinHash(String(normDigits(cur || '')).trim(), state.settings.pinSalt);
    if (h !== state.settings.pinHash) { toast('الرقم الحالي غلط'); return; }
  }
  if (!/^\d{4}$/.test(p1)) { toast('الرقم لازم يكون ٤ أرقام بالظبط'); return; }
  if (p1 !== p2) { toast('التأكيد مش مطابق'); return; }
  state.settings.pinSalt = pinSalt();
  state.settings.pinHash = await pinHash(p1, state.settings.pinSalt);
  pinUnlocked = true;
  save(); closeSheet(); render();
  toast('اتفعل القفل — هيطلبه كل مرة تفتح');
}

function openPinRemoveSheet() {
  openSheet(`${sheetHeader('إلغاء القفل', 'اكتب الرقم الحالي للتأكيد')}
    <div class="field"><label>الرقم الحالي</label><input id="pinCur" class="input" type="password" inputmode="numeric" maxlength="4" autocomplete="off" data-autofocus></div>
    <button class="btn danger" data-act="pin-remove" style="width:100%">إلغاء القفل</button>
    <div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">تراجع</button></div>`);
}

async function removePinFromSheet() {
  const cur = String(normDigits((document.getElementById('pinCur') || {}).value || '')).trim();
  const h = await pinHash(cur, state.settings.pinSalt);
  if (h !== state.settings.pinHash) { toast('الرقم غلط'); return; }
  delete state.settings.pinHash;
  delete state.settings.pinSalt;
  save(); closeSheet(); render();
  toast('اتلغى القفل');
}

function pinSettingsCardHTML() {
  const has = pinSet();
  return `<div class="card pad" style="margin-bottom:14px">
    <div class="row" style="gap:12px">
      <span class="ic">${ic('alert')}</span>
      <span class="tx grow"><span class="t1">قفل التطبيق</span><span class="t2">${has ? 'مفعّل — يطلب الرقم السري عند الفتح' : 'غير مفعّل — قفل مصاريفك برقم سري'}</span></span>
    </div>
    <div class="row" style="gap:8px;margin-top:10px">
      <button class="btn ${has ? 'ghost' : ''}" data-act="pin-set-open" style="flex:1;padding:9px">${has ? 'تغيير الرقم' : 'فعّل القفل'}</button>
      ${has ? `<button class="btn ghost" data-act="pin-remove-open" style="flex:1;padding:9px">إلغاء القفل</button>` : ''}
    </div>
  </div>`;
}

/* ============================ أكتر ما صرفت عليه ============================ */
function topNotesSectionHTML(key) {
  const freq = {};
  state.tx.forEach(t => {
    if (t.type !== 'expense' || !t.note || monthOf(t.date) !== key) return;
    const n = String(t.note).trim().replace(/\s+/g, ' ');
    if (n.length < 2) return;
    if (!freq[n]) freq[n] = { n, total: 0, count: 0 };
    freq[n].total += Number(t.amount) || 0;
    freq[n].count++;
  });
  const top = Object.values(freq).sort((a, b) => b.total - a.total).slice(0, 6);
  if (!top.length) return '';
  const max = Math.max.apply(null, top.map(x => x.total).concat([1]));
  return `<div class="section"><div class="section-head"><h2>أكتر ما صرفت عليه</h2><span class="tiny muted">${monthLabel(key)}</span></div>
    <div class="card pad">
      ${top.map(x => `<div style="margin-bottom:12px">
        <div class="row" style="justify-content:space-between"><span class="small" style="font-weight:700">${esc(x.n)}</span><span class="small tnum">${money(x.total)}${x.count > 1 ? ` <span class="tiny muted">×${x.count}</span>` : ''}</span></div>
        <div class="progress" style="height:6px;margin-top:5px"><i style="width:${clamp((x.total / max) * 100, 3, 100)}%"></i></div>
      </div>`).join('')}
    </div></div>`;
}

/* ============================ تذكير تسجيل النهاردة ============================ */
function todayNudgeHTML() {
  if (month !== monthKey() || !state.tx.length) return '';
  if (state.tx.some(t => t.date === todayStr())) return '';
  return `<button class="card pad" data-act="add" style="display:block;width:100%;text-align:right;cursor:pointer;border:1.5px dashed rgba(14,124,102,.45);background:rgba(14,124,102,.05)">
    <div class="row" style="justify-content:space-between;align-items:center">
      <span class="small" style="font-weight:700;display:inline-flex;align-items:center;gap:6px">${ic('receipt')} لسه ما سجلتش النهاردة</span>
      <span class="tiny" style="color:var(--brand);font-weight:800">سجّل دلوقتي ←</span>
    </div>
  </button>`;
}

/* ============================ حقن الجولة 9 ============================ */
const _renderCore9 = render;
render = function () {
  _renderCore9();
  try {
    const root = document.getElementById('view');
    if (!root) return;
    if (view === 'home') {
      const nudge = todayNudgeHTML();
      if (nudge) {
        const first = root.querySelector('main.page .section');
        if (first) first.insertAdjacentHTML('beforebegin', '<div class="section">' + nudge + '</div>');
      }
    } else if (view === 'reports') {
      const main = root.querySelector('main.page') || root;
      const tn = topNotesSectionHTML(month);
      if (tn) main.insertAdjacentHTML('beforeend', tn);
    } else if (view === 'settings') {
      const firstCard = root.querySelector('.card.pad');
      if (firstCard) firstCard.insertAdjacentHTML('afterend', pinSettingsCardHTML());
    }
  } catch (e) { console.error('extras9', e); }
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  switch (el.dataset.act) {
    case 'pin-set-open': openPinSetSheet(); break;
    case 'pin-save': savePinFromSheet(); break;
    case 'pin-remove-open': openPinRemoveSheet(); break;
    case 'pin-remove': removePinFromSheet(); break;
    case 'pk': {
      if (pinEntry.length >= 4) return;
      pinEntry += el.dataset.v;
      pinDotsUpdate();
      if (pinEntry.length === 4) setTimeout(pinTryUnlock, 120);
      break;
    }
    case 'pk-del': pinEntry = pinEntry.slice(0, -1); pinDotsUpdate(); break;
    case 'pk-forgot': {
      const err = document.getElementById('pinErr');
      if (err) err.innerHTML = 'مفيش استرجاع للرقم — امسح بيانات التطبيق من إعدادات جهازك وهتبدأ من الأول';
      break;
    }
    default: return;
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && pinSet()) pinUnlocked = false;
  if (document.visibilityState === 'visible' && pinSet() && !pinUnlocked && appBooted) showPinLock();
});

// خط أنيميشن الغلط
(function () {
  const st = document.createElement('style');
  st.textContent = '@keyframes pinShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}';
  document.head.appendChild(st);
})();


/* ============================ المحافظ والأرصدة ============================ */
let transferForm = { from: 'cash', to: 'card', amount: '', note: '' };

function walletsCfg() { if (!state.wallets || typeof state.wallets !== 'object') state.wallets = {}; return state.wallets; }
function transfersList() { if (!Array.isArray(state.transfers)) state.transfers = []; return state.transfers; }

function methodBalance(mid) {
  const start = Number((walletsCfg()[mid] || {}).start) || 0;
  let bal = start;
  state.tx.forEach(t => {
    if (t.method !== mid) return;
    bal += t.type === 'income' ? (Number(t.amount) || 0) : -(Number(t.amount) || 0);
  });
  transfersList().forEach(tr => {
    if (tr.to === mid) bal += Number(tr.amount) || 0;
    if (tr.from === mid) bal -= Number(tr.amount) || 0;
  });
  return round2(bal);
}

function methodMonthFlow(mid, key) {
  let inc = 0, exp = 0;
  state.tx.forEach(t => {
    if (t.method !== mid || monthOf(t.date) !== key) return;
    if (t.type === 'income') inc += Number(t.amount) || 0;
    else exp += Number(t.amount) || 0;
  });
  return { inc: round2(inc), exp: round2(exp) };
}

function walletsCardHTML() {
  const hasStart = METHODS.some(m => Number((walletsCfg()[m.id] || {}).start) > 0);
  const rows = METHODS.map(m => {
    const bal = methodBalance(m.id);
    return `<span style="flex:1;min-width:0;background:var(--bg-2);border-radius:11px;padding:8px 9px;text-align:center">
      <span class="tiny muted" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${m.name}</span>
      <b class="tnum" style="font-size:14px;color:${bal < 0 ? 'var(--danger)' : 'var(--ink)'}">${money(bal)}</b>
    </span>`;
  }).join('');
  return `<button class="card pad" data-act="wallets" style="display:block;width:100%;text-align:right;cursor:pointer">
    <div class="row" style="justify-content:space-between;align-items:center">
      <span class="tiny muted" style="font-weight:700">محافظك</span>
      <span class="tiny muted">${hasStart ? 'اضغط للإدارة والتحويل' : 'حدّد أرصدتك الابتدائية'}</span>
    </div>
    <div class="row" style="gap:7px;margin-top:9px">${rows}</div>
  </button>`;
}

function openWalletsSheet() {
  const cards = METHODS.map(m => {
    const bal = methodBalance(m.id);
    const flow = methodMonthFlow(m.id, monthKey());
    const start = Number((walletsCfg()[m.id] || {}).start) || 0;
    return `<div class="card pad" style="margin-bottom:10px">
      <div class="row" style="justify-content:space-between;align-items:center">
        <b class="small">${m.name}</b>
        <b class="tnum" style="color:${bal < 0 ? 'var(--danger)' : 'var(--brand)'};font-size:16px">${money(bal)}</b>
      </div>
      <div class="tiny muted" style="margin-top:5px">ابتدائي ${money(start)} · دخل الشهر ${num(flow.inc)} · مصروفه ${num(flow.exp)}</div>
      <div class="row" style="gap:6px;margin-top:9px;align-items:center">
        <input class="input" data-wallet-start="${m.id}" inputmode="decimal" placeholder="الرصيد الابتدائي" value="${start || ''}" style="flex:1;min-width:0;min-height:44px;padding:10px;font-size:13px">
        <button class="btn ghost" data-act="save-wallet" data-id="${m.id}" style="padding:8px 12px;font-size:12px">حفظ</button>
      </div>
    </div>`;
  }).join('');
  const recent = transfersList().slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 5);
  openSheet(`${sheetHeader('محافظك', 'الأرصدة بتتحسب لحظيًا من عملياتك وتحويلاتك')}
    ${cards}
    <div class="tiny muted" style="font-weight:700;margin:10px 2px 8px">تحويل بين المحافظ</div>
    <div class="row" style="gap:8px">
      <div class="field" style="flex:1"><label>من</label><select id="trFrom" class="input">${METHODS.map(m => `<option value="${m.id}" ${transferForm.from === m.id ? 'selected' : ''}>${m.name}</option>`).join('')}</select></div>
      <div class="field" style="flex:1"><label>إلى</label><select id="trTo" class="input">${METHODS.map(m => `<option value="${m.id}" ${transferForm.to === m.id ? 'selected' : ''}>${m.name}</option>`).join('')}</select></div>
    </div>
    <div class="field"><label>المبلغ</label><input id="trAmount" class="input" inputmode="decimal" placeholder="0" autocomplete="off" value="${esc(transferForm.amount)}"></div>
    <button class="btn" data-act="save-transfer" style="width:100%">سجّل التحويل</button>
    ${recent.length ? `<div class="tiny muted" style="font-weight:700;margin:14px 2px 8px">آخر التحويلات</div>
      <div class="csv-preview">${recent.map(tr => `<div class="csv-row">
        <span class="avatar" style="background:var(--bg-2)">${ic('wallet')}</span>
        <div class="grow"><b>${METHOD[tr.from] ? METHOD[tr.from].name : tr.from} ← ${METHOD[tr.to] ? METHOD[tr.to].name : tr.to}</b><div class="tiny muted">${dayLabel(tr.date)}${tr.note ? ' · ' + esc(tr.note) : ''}</div></div>
        <span class="tnum" style="font-weight:800;font-size:13px">${money(tr.amount)}</span>
        <button class="link" data-act="del-transfer" data-id="${tr.id}" style="color:var(--danger);font-size:12px">حذف</button>
      </div>`).join('')}</div>` : ''}
    <div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">تمام</button></div>`);
}

function saveWalletStart(mid) {
  const inp = document.querySelector(`[data-wallet-start="${mid}"]`);
  if (!inp) return;
  let val = round2(evalAmount(inp.value));
  if (!isFinite(val)) val = round2(parseFloat(String(normDigits(inp.value)).replace(',', '.')));
  if (inp.value.trim() === '') val = 0;
  if (!isFinite(val) || val < 0 || val > 100000000) { toast('اكتب رصيد صحيح'); return; }
  if (!walletsCfg()[mid]) state.wallets[mid] = {};
  state.wallets[mid].start = val;
  vibrate(); save(); render(); openWalletsSheet();
  toast('اتحفظ الرصيد الابتدائي');
}

function saveTransferFromSheet() {
  const from = (document.getElementById('trFrom') || {}).value;
  const to = (document.getElementById('trTo') || {}).value;
  let amount = round2(evalAmount((document.getElementById('trAmount') || {}).value || ''));
  if (!isFinite(amount)) amount = round2(parseFloat(String(normDigits((document.getElementById('trAmount') || {}).value || '')).replace(',', '.')));
  if (!from || !to || from === to) { toast('اختار محفظتين مختلفتين'); return; }
  if (!amount || amount <= 0) { toast('اكتب مبلغ صحيح'); return; }
  if (amount > 100000000) { toast('المبلغ كبير جدًا'); return; }
  transfersList().push({ id: uid(), from, to, amount, date: todayStr(), note: '', createdAt: Date.now() });
  transferForm = { from, to, amount: '', note: '' };
  vibrate(); save(); render(); openWalletsSheet();
  toast('تم التحويل من ' + METHOD[from].name + ' لـ ' + METHOD[to].name);
}

function deleteTransfer(id) {
  state.transfers = transfersList().filter(t => t.id !== id);
  save(); render(); openWalletsSheet();
  toast('اتحذف التحويل');
}

/* ============================ حقن الجولة 10 ============================ */
const _renderCore10 = render;
render = function () {
  _renderCore10();
  try {
    if (view !== 'home') return;
    const root = document.getElementById('view');
    if (!root) return;
    const wc = walletsCardHTML();
    const plansBtn = root.querySelector('[data-act="plans"]');
    const debtsBtn = root.querySelector('[data-act="debts"]');
    const wk = root.querySelector('.wk');
    const anchor = (plansBtn && plansBtn.closest('.section')) || (debtsBtn && debtsBtn.closest('.section')) || (wk && wk.closest('.section')) || root.querySelector('.section');
    if (anchor) anchor.insertAdjacentHTML('afterend', '<div class="section">' + wc + '</div>');
  } catch (e) { console.error('extras10', e); }
};

const _insightsCore10 = insightsFor;
insightsFor = function (key) {
  const out = _insightsCore10(key);
  try {
    if (key === monthKey()) {
      const neg = METHODS.filter(m => methodBalance(m.id) < 0);
      if (neg.length) out.push({ tone: 'bad', icon: 'wallet', title: 'رصيد بالسالب في ' + neg[0].name, text: `رصيد <b>${neg[0].name}</b> نازل تحت الصفر (<b>${money(methodBalance(neg[0].id))}</b>). راجع الرصيد الابتدائي أو العمليات المسجلة عليه.` });
    }
  } catch (e) {}
  return out;
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  switch (el.dataset.act) {
    case 'wallets': openWalletsSheet(); break;
    case 'save-wallet': saveWalletStart(el.dataset.id); break;
    case 'save-transfer': saveTransferFromSheet(); break;
    case 'del-transfer': deleteTransfer(el.dataset.id); break;
    default: return;
  }
});

/* ============================ حقن الجولة 12: دورة الراتب ============================ */
function payday() {
  const d = Math.round(Number(state.settings.payday) || 0);
  return d >= 1 && d <= 28 ? d : 0;
}
function cycleRange(ref) {
  const day = payday();
  if (!day) return null;
  const today = ref ? new Date(ref) : new Date();
  let sy = today.getFullYear(), sm = today.getMonth();
  if (today.getDate() < day) { sm -= 1; if (sm < 0) { sm = 11; sy -= 1; } }
  const start = new Date(sy, sm, day);
  const end = new Date(sy, sm + 1, day);
  const days = Math.round((end - start) / 86400000);
  const elapsed = clamp(Math.floor((today - start) / 86400000) + 1, 1, days);
  return { start, end, days, elapsed, left: Math.max(days - elapsed, 0), startKey: ymd(start), endKey: ymd(end) };
}
function cycleStats(r) {
  const st = { inc: 0, exp: 0, byCat: {}, count: 0 };
  if (!r) return st;
  state.tx.forEach(t => {
    if (t.date < r.startKey || t.date >= r.endKey) return;
    st.count++;
    if (t.type === 'income') st.inc += Number(t.amount) || 0;
    else {
      st.exp += Number(t.amount) || 0;
      st.byCat[t.cat] = (st.byCat[t.cat] || 0) + (Number(t.amount) || 0);
    }
  });
  st.inc = round2(st.inc); st.exp = round2(st.exp); st.left = round2(st.inc - st.exp);
  return st;
}
function cycDate(dt) { return dt.getDate() + ' ' + MONTHS_AR[dt.getMonth()]; }

function cycleCardHTML() {
  if (!payday()) {
    return `<button class="card pad" data-act="cycle" style="display:block;width:100%;text-align:right;cursor:pointer">
      <div class="row" style="gap:12px;align-items:center">
        <span style="color:var(--brand)">${ic('calendar','xl')}</span>
        <div class="grow"><b class="small">دورة الراتب</b><div class="tiny muted" style="margin-top:3px">حدّد يوم ما بيوصلك راتبك، والتطبيق يحسب مصاريفك من راتب لراتب.</div></div>
        <span class="tiny" style="color:var(--brand);font-weight:700">تحديد</span>
      </div>
    </button>`;
  }
  const r = cycleRange();
  const s = cycleStats(r);
  const hasInc = s.inc > 0;
  const p = hasInc ? clamp((s.exp / s.inc) * 100, 0, 100) : 0;
  const cls = p >= 100 ? 'over' : (p >= 85 ? 'warn' : '');
  return `<button class="card pad" data-act="cycle" style="display:block;width:100%;text-align:right;cursor:pointer">
    <div class="row" style="justify-content:space-between;align-items:center">
      <span class="tiny muted" style="font-weight:700">دورة الراتب</span>
      <span class="tiny muted">${cycDate(r.start)} ← ${cycDate(r.end)}</span>
    </div>
    <div class="row" style="justify-content:space-between;align-items:flex-end;margin-top:6px">
      <div>
        <div class="tiny muted">${hasInc ? (s.left >= 0 ? 'فاضل من الدورة' : 'زيادة عن دخل الدورة') : 'مصروف الدورة'}</div>
        <div class="tnum" style="font-size:22px;font-weight:800;color:${hasInc && s.left < 0 ? 'var(--danger)' : 'var(--ink)'}">${money(hasInc ? Math.abs(s.left) : s.exp)}</div>
      </div>
      <div class="tiny muted" style="text-align:left;line-height:1.5">صرفت ${money(s.exp)}${hasInc ? '<br>من دخل ' + money(s.inc) : ''}</div>
    </div>
    ${hasInc ? `<div class="progress" style="margin-top:9px"><i class="${cls}" style="width:${p}%"></i></div>` : ''}
    <div class="row" style="justify-content:space-between;margin-top:7px">
      <span class="tiny muted">${r.left > 0 ? 'فاضل ' + pl(r.left, 'يوم', 'يومين', 'أيام', 'يوم') + ' في الدورة' : 'آخر يوم في الدورة'}</span>
      <span class="tiny muted">${hasInc && r.left > 0 && s.left > 0 ? 'يعني ' + money(Math.round(s.left / r.left)) + ' في اليوم' : ''}</span>
    </div>
  </button>`;
}

function openCycleSheet(edit) {
  const day = payday();
  if (!day || edit) {
    openSheet(`${sheetHeader('دورة الراتب', 'يوم ما بيوصلك راتبك كل شهر')}
      <div class="amount-field"><input id="paydayInput" data-autofocus type="text" inputmode="numeric" value="${day || ''}" placeholder="25" aria-label="يوم الراتب"><span class="cur">يوم</span></div>
      <div class="quick-amts">${[1, 15, 25, 28].map(v => `<button data-act="payday-chip" data-v="${v}">${v}</button>`).join('')}</div>
      <div class="tiny muted" style="text-align:center;margin:8px 0 12px">من 1 لـ 28، عشان يظبط في كل الشهور.</div>
      <div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">إلغاء</button><button class="btn" data-act="save-payday">حفظ</button></div>`);
    return;
  }
  const r = cycleRange();
  const s = cycleStats(r);
  const cats = Object.keys(s.byCat).map(id => ({ id, v: s.byCat[id] })).sort((a, b) => b.v - a.v).slice(0, 5);
  const top = cats.length ? cats[0].v : 0;
  openSheet(`${sheetHeader('دورة الراتب', 'من ' + cycDate(r.start) + ' لـ ' + cycDate(r.end) + ' · فاضل ' + pl(r.left, 'يوم', 'يومين', 'أيام', 'يوم'))}
    <div class="stat-grid" style="margin-bottom:12px">
      <div class="stat"><div class="k">دخل الدورة</div><div class="v">${num(s.inc)}</div><div class="d">${s.count} عملية في الدورة</div></div>
      <div class="stat"><div class="k">مصروف الدورة</div><div class="v">${num(s.exp)}</div><div class="d">${s.inc > 0 ? pct(clamp((s.exp / s.inc) * 100, 0, 999)) + ' من الدخل' : 'مفيش دخل مسجّل'}</div></div>
    </div>
    ${s.inc > 0 ? `<div class="card pad" style="margin-bottom:12px">
      <div class="row" style="justify-content:space-between"><span class="small" style="font-weight:700">${s.left >= 0 ? 'الفاضل في الدورة' : 'زيادة عن دخل الدورة'}</span><b class="tnum ${s.left < 0 ? 'tone-bad' : ''}">${money(Math.abs(s.left))}</b></div>
      ${r.left > 0 && s.left > 0 ? `<div class="tiny muted" style="margin-top:5px">يعني ${money(Math.round(s.left / r.left))} في اليوم لباقي ${pl(r.left, 'يوم', 'يومين', 'أيام', 'يوم')}.</div>` : ''}
    </div>` : ''}
    ${cats.length ? `<div class="tiny muted" style="font-weight:700;margin:0 2px 8px">أعلى البنود في الدورة</div>
      <div class="card pad" style="margin-bottom:12px">${cats.map(c => {
        const cc = CAT[c.id] || CAT.other;
        return `<div style="margin-bottom:10px">
          <div class="row" style="justify-content:space-between;margin-bottom:5px"><div class="row" style="gap:6px"><span>${ic(cc.icon)}</span><span class="small">${esc(cc.name)}</span></div><span class="tiny muted tnum">${money(c.v)}</span></div>
          <div class="progress" style="height:6px"><i style="width:${clamp((c.v / (top || 1)) * 100, 2, 100)}%;background:${cc.color}"></i></div>
        </div>`;
      }).join('')}</div>` : ''}
    <button class="btn ghost" data-act="edit-payday" style="width:100%">${ic('edit')} تغيير يوم الراتب (${day})</button>
    <div class="sheet-actions"><button class="btn" data-act="close-sheet">تمام</button></div>`);
}
function savePaydayFromSheet() {
  const el = document.getElementById('paydayInput');
  const v = Math.round(Number(String(el ? el.value : '').replace(/[^\d]/g, '')));
  if (!(v >= 1 && v <= 28)) { toast('اكتب يوم من 1 لـ 28'); return; }
  state.settings.payday = v;
  save(); closeSheet(); render();
  toast('دورة الراتب بتبدأ يوم ' + v);
}

const _renderCore12 = render;
render = function () {
  _renderCore12();
  try {
    const root = document.getElementById('view');
    if (!root) return;
    if (view === 'home') {
      const daily = root.querySelector('.daily-card');
      const anchor = (daily && daily.closest('.section')) || root.querySelector('.section');
      if (anchor) anchor.insertAdjacentHTML('afterend', '<div class="section">' + cycleCardHTML() + '</div>');
    } else if (view === 'settings') {
      const card = root.querySelector('.card.pad');
      if (card && !card.querySelector('[data-act="cycle"]')) {
        card.insertAdjacentHTML('beforeend', `<button class="setting" data-act="cycle"><span class="ic">${ic('calendar')}</span><span class="tx"><span class="t1">دورة الراتب</span><span class="t2">${payday() ? 'الدورة بتبدأ يوم ' + payday() + ' — اضغط للتغيير' : 'حدّد يوم الراتب عشان تشوف مصاريفك من راتب لراتب'}</span></span><span class="arrow">←</span></button>`);
      }
    }
  } catch (e) { console.error('extras12', e); }
};

const _insightsCore12 = insightsFor;
insightsFor = function (key) {
  const out = _insightsCore12(key);
  try {
    if (key === monthKey() && payday()) {
      const r = cycleRange();
      const s = cycleStats(r);
      if (s.inc > 0 && s.left < 0) {
        out.push({ tone: 'bad', icon: 'alert', title: 'دورة الراتب خلصت فلوسها', text: `صرفت <b>${money(s.exp)}</b> من دخل الدورة <b>${money(s.inc)}</b>، وفاضل <b>${r.left}</b> يوم على الراتب الجاي.` });
      } else if (s.inc > 0 && r.left > 0 && r.left <= 5) {
        out.push({ tone: 'warn', icon: 'calendar', title: 'باقي ' + pl(r.left, 'يوم', 'يومين', 'أيام', 'يوم') + ' في دورة الراتب', text: `فاضل <b>${money(s.left)}</b>، يعني <b>${money(Math.round(s.left / r.left))}</b> في اليوم.` });
      }
    }
  } catch (e) {}
  return out;
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  switch (el.dataset.act) {
    case 'cycle': openCycleSheet(); break;
    case 'edit-payday': openCycleSheet(true); break;
    case 'payday-chip': { const inp = document.getElementById('paydayInput'); if (inp) { inp.value = el.dataset.v; inp.focus(); } break; }
    case 'save-payday': savePaydayFromSheet(); break;
    default: return;
  }
});

/* ============================ حقن الجولة 13: اختصارات المصاريف ============================ */
let tplForm = { label: '', amount: '', cat: 'food' };

function tplList() { if (!Array.isArray(state.templates)) state.templates = []; return state.templates; }

function tplChipHTML(t) {
  const c = CAT[t.cat] || CAT.other;
  return `<button class="chip" data-act="use-tpl" data-id="${t.id}" style="display:inline-flex;align-items:center;gap:6px;white-space:nowrap;flex:none">
    <span style="display:inline-flex;width:14px;height:14px;flex:none">${ic(c.icon)}</span>
    <span>${esc(t.label)}</span>
    <b class="tnum" style="font-size:11.5px;opacity:.75">${num(t.amount)}</b>
  </button>`;
}

function tplRowHTML() {
  const list = tplList();
  return `<div class="section">
    <div class="section-head"><h2>اختصاراتي</h2><button class="link" data-act="tpl-manage">إدارة ←</button></div>
    <div class="row" style="gap:7px;flex-wrap:wrap">
      ${list.length ? list.slice(0, 6).map(tplChipHTML).join('') : `<span class="tiny muted" style="padding:7px 2px">حوّل عملياتك المتكررة لاختصارات، وبعدها تسجيلها بضغطة واحدة.</span>
        <button class="link small" data-act="tpl-add" style="font-weight:700;color:var(--brand)">${ic('plus')} أضف أول اختصار</button>`}
    </div>
  </div>`;
}

function useTpl(id) {
  const t = tplList().find(x => x.id === id);
  if (!t) return;
  const tx = { id: uid(), type: t.type || 'expense', amount: Number(t.amount) || 0, cat: t.cat, date: todayStr(), note: t.label, method: t.method || 'cash', createdAt: Date.now() };
  state.tx.push(tx);
  save(); render();
  const c = CAT[t.cat] || CAT.other;
  toastAction('تم تسجيل ' + money(tx.amount) + ' في ' + c.name, 'تراجع', () => {
    state.tx = state.tx.filter(x => x.id !== tx.id);
    save(); render(); toast('تم التراجع');
  });
}

function openTplSheet() {
  const list = tplList();
  const seen = new Set();
  const picks = [];
  state.tx.slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).forEach(t => {
    if (t.type !== 'expense' || !t.note) return;
    const key = t.note + '|' + t.amount;
    if (seen.has(key)) return;
    seen.add(key);
    if (list.some(x => x.label === t.note && Number(x.amount) === Number(t.amount))) return;
    picks.push(t);
  });
  openSheet(`${sheetHeader('اختصاراتي', 'اضغط على الاختصار في الرئيسية عشان تسجّل العملية فورًا')}
    <div class="field"><label for="tplLabel">اسم الاختصار</label><input id="tplLabel" class="input" maxlength="24" placeholder="مثال: قهوة الصبح" autocomplete="off" value="${esc(tplForm.label)}"></div>
    <div class="field"><label for="tplAmount">المبلغ</label><input id="tplAmount" class="input" inputmode="decimal" placeholder="0" autocomplete="off" value="${esc(tplForm.amount)}"></div>
    <div class="field"><label>البند</label><div class="cat-grid">
      ${EXPENSE_CATS.map(c => `<button class="cat-btn" data-act="tpl-cat" data-v="${c.id}" aria-pressed="${tplForm.cat === c.id}"><span class="em">${ic(c.icon)}</span><span class="nm">${esc(c.name)}</span></button>`).join('')}
    </div></div>
    <button class="btn" data-act="save-tpl" style="width:100%;margin-bottom:14px">أضف الاختصار</button>
    ${picks.length ? `<div class="tiny muted" style="font-weight:700;margin:0 2px 8px">من آخر عملياتك</div>
      <div class="row" style="gap:7px;flex-wrap:wrap;margin-bottom:14px">${picks.slice(0, 4).map(t => `<button class="chip" data-act="tpl-pick" data-id="${t.id}">${esc(t.note)} · ${num(t.amount)}</button>`).join('')}</div>` : ''}
    ${list.length ? `<div class="tiny muted" style="font-weight:700;margin:0 2px 8px">الاختصارات (${list.length})</div>
      <div class="csv-preview">${list.map(t => {
        const c = CAT[t.cat] || CAT.other;
        return `<div class="csv-row">
          <span class="avatar" style="background:${c.color}1A">${ic(c.icon)}</span>
          <div class="grow"><b>${esc(t.label)}</b><div class="tiny muted">${esc(c.name)}</div></div>
          <span class="tnum" style="font-weight:800;font-size:13px">${money(t.amount)}</span>
          <button class="link" data-act="del-tpl" data-id="${t.id}" style="color:var(--danger);font-size:12px">حذف</button>
        </div>`;
      }).join('')}</div>` : ''}
    <div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">تمام</button></div>`);
}

function syncTplFields() {
  const l = document.getElementById('tplLabel');
  const a = document.getElementById('tplAmount');
  if (l) tplForm.label = l.value;
  if (a) tplForm.amount = a.value;
}

function saveTplFromSheet() {
  const label = String((document.getElementById('tplLabel') || {}).value || '').trim();
  const raw = String((document.getElementById('tplAmount') || {}).value || '').replace(',', '.');
  const amount = round2(parseFloat(raw));
  if (!label) { toast('اكتب اسم للاختصار'); return; }
  if (!(amount > 0)) { toast('اكتب مبلغ صحيح'); return; }
  if (tplList().length >= 12) { toast('الحد الأقصى 12 اختصار'); return; }
  tplList().push({ id: uid(), label: label.slice(0, 24), amount, cat: tplForm.cat || 'food', type: 'expense', method: 'cash', createdAt: Date.now() });
  tplForm = { label: '', amount: '', cat: 'food' };
  save(); closeSheet(); render(); toast('تم حفظ الاختصار');
}

function delTpl(id) {
  const t = tplList().find(x => x.id === id);
  if (!t) return;
  state.templates = tplList().filter(x => x.id !== id);
  save(); render(); openTplSheet();
  toastAction('تم حذف الاختصار', 'تراجع', () => { tplList().push(t); save(); render(); openTplSheet(); });
}

const _renderCore13 = render;
render = function () {
  _renderCore13();
  try {
    if (view !== 'home') return;
    const root = document.getElementById('view');
    if (!root) return;
    const cyc = root.querySelector('[data-act="cycle"]');
    const anchor = (cyc && cyc.closest('.section')) || root.querySelector('.section');
    if (anchor) anchor.insertAdjacentHTML('afterend', tplRowHTML());
  } catch (e) { console.error('extras13', e); }
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  switch (el.dataset.act) {
    case 'use-tpl': useTpl(el.dataset.id); break;
    case 'tpl-manage': case 'tpl-add': openTplSheet(); break;
    case 'tpl-cat': syncTplFields(); tplForm.cat = el.dataset.v; openTplSheet(); break;
    case 'save-tpl': saveTplFromSheet(); break;
    case 'del-tpl': delTpl(el.dataset.id); break;
    case 'tpl-pick': {
      const t = state.tx.find(x => x.id === el.dataset.id);
      if (!t) break;
      if (tplList().length >= 12) { toast('الحد الأقصى 12 اختصار'); break; }
      tplList().push({ id: uid(), label: String(t.note).slice(0, 24), amount: Number(t.amount) || 0, cat: t.cat, type: 'expense', method: t.method || 'cash', createdAt: Date.now() });
      save(); render(); openTplSheet(); toast('تم الحفظ كاختصار');
      break;
    }
    default: return;
  }
});

/* ============================ حقن الجولة 14: مقارنة شهرين ============================ */
let cmpState = { a: monthKey(), b: addMonths(monthKey(), -1) };

function cmpMonths() {
  if (!cmpState.a || cmpState.a > monthKey()) cmpState.a = monthKey();
  if (!cmpState.b) cmpState.b = addMonths(cmpState.a, -1);
  return cmpState;
}

function cmpCardHTML() {
  return `<button class="card pad" data-act="compare" style="display:block;width:100%;text-align:right;cursor:pointer">
    <div class="row" style="gap:12px;align-items:center">
      <span style="color:var(--brand)">${ic('chart','xl')}</span>
      <div class="grow"><b class="small">قارن شهرين</b><div class="tiny muted" style="margin-top:3px">شوف الفرق بين أي شهرين بند بند، وأكتر حاجة زادت وأكتر حاجة وفّرت.</div></div>
      <span class="tiny" style="color:var(--brand);font-weight:700">افتح</span>
    </div>
  </button>`;
}

function cmpTotals(key) {
  const t = totals(key);
  const inc = monthIncome(key) || t.inc;
  return { inc: round2(inc), exp: round2(t.exp), saved: round2(inc - t.exp) };
}

function openCompareSheet() {
  const m = cmpMonths();
  const A = cmpTotals(m.a), B = cmpTotals(m.b);
  const aCats = spendByCat(m.a), bCats = spendByCat(m.b);
  const ids = Array.from(new Set(Object.keys(aCats).concat(Object.keys(bCats))));
  const rows = ids.map(id => ({ id, a: round2(aCats[id] || 0), b: round2(bCats[id] || 0) }))
    .map(r => Object.assign(r, { d: round2(r.a - r.b) }))
    .sort((x, y) => Math.abs(y.d) - Math.abs(x.d));
  const maxV = Math.max(...rows.map(r => Math.max(r.a, r.b)), 1);
  const diff = round2(A.exp - B.exp);
  const pctDiff = B.exp > 0 ? Math.round((diff / B.exp) * 100) : null;
  const up = rows.filter(r => r.d > 0)[0];
  const down = rows.filter(r => r.d < 0).sort((x, y) => x.d - y.d)[0];
  const monthPick = (which) => `<div class="row" style="gap:6px;align-items:center;justify-content:space-between">
      <button class="icon-btn" style="background:var(--bg-2);color:var(--ink);border-color:var(--line);width:38px;height:44px;flex:none" data-act="cmp-move" data-w="${which}" data-d="-1" aria-label="الشهر السابق">‹</button>
      <b class="small" style="flex:1;min-width:0;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${monthLabel(m[which])}</b>
      <button class="icon-btn" style="background:var(--bg-2);color:var(--ink);border-color:var(--line);width:38px;height:44px;flex:none" data-act="cmp-move" data-w="${which}" data-d="1" aria-label="الشهر التالي" ${m[which] >= monthKey() ? 'disabled' : ''}>›</button>
    </div>`;
  openSheet(`${sheetHeader('قارن شهرين', 'المقارنة بين مصاريف الشهرين')}
    <div class="card pad" style="margin-bottom:12px">
      <div class="row" style="gap:10px;flex-wrap:wrap">
        <div style="flex:1 1 130px;min-width:0"><div class="tiny muted" style="margin-bottom:4px">الشهر الأول</div>${monthPick('a')}</div>
        <div style="flex:1 1 130px;min-width:0"><div class="tiny muted" style="margin-bottom:4px">الشهر التاني</div>${monthPick('b')}</div>
      </div>
    </div>
    <div class="stat-grid" style="margin-bottom:12px">
      <div class="stat"><div class="k">مصروف ${monthLabel(m.a)}</div><div class="v">${num(A.exp)}</div><div class="d">${pctDiff == null ? 'مفيش مصاريف في ' + monthLabel(m.b) : (pctDiff > 0 ? 'أعلى بـ ' + pctDiff + '٪' : (pctDiff < 0 ? 'أقل بـ ' + Math.abs(pctDiff) + '٪' : 'زي الشهر التاني'))}</div></div>
      <div class="stat"><div class="k">مصروف ${monthLabel(m.b)}</div><div class="v">${num(B.exp)}</div><div class="d">${diff === 0 ? 'زي الشهر الأول بالظبط' : (diff > 0 ? 'الشهر الأول أعلى بـ ' + money(diff) : 'الشهر الأول أقل بـ ' + money(Math.abs(diff)))}</div></div>
    </div>
    ${up || down ? `<div class="card pad" style="margin-bottom:12px">
      ${up ? `<div class="row" style="gap:8px;align-items:flex-start"><span class="tone-bad">${ic('trendUp')}</span><div class="grow"><b class="small">أكتر حاجة زادت: ${esc((CAT[up.id] || CAT.other).name)}</b><div class="tiny muted" style="margin-top:2px">+${money(up.d)} مقارنة بـ ${monthLabel(m.b)}</div></div></div>` : ''}
      ${down ? `<div class="row" style="gap:8px;align-items:flex-start;${up ? 'margin-top:10px' : ''}"><span class="tone-good">${ic('trendDown')}</span><div class="grow"><b class="small">أكتر حاجة وفّرت: ${esc((CAT[down.id] || CAT.other).name)}</b><div class="tiny muted" style="margin-top:2px">−${money(Math.abs(down.d))} مقارنة بـ ${monthLabel(m.b)}</div></div></div>` : ''}
    </div>` : ''}
    ${rows.length ? `<div class="tiny muted" style="font-weight:700;margin:0 2px 8px">بند بند</div>
      <div class="card pad">${rows.map(r => {
        const c = CAT[r.id] || CAT.other;
        const wa = clamp((r.a / maxV) * 100, 0, 100), wb = clamp((r.b / maxV) * 100, 0, 100);
        return `<div style="margin-bottom:12px">
          <div class="row" style="justify-content:space-between;margin-bottom:5px">
            <div class="row" style="gap:6px"><span>${ic(c.icon)}</span><span class="small" style="font-weight:700">${esc(c.name)}</span></div>
            <span class="tiny ${r.d > 0 ? 'tone-bad' : (r.d < 0 ? 'tone-good' : 'muted')}" style="font-weight:700">${r.d === 0 ? 'بدون تغيير' : (r.d > 0 ? '+' : '−') + num(Math.abs(r.d))}</span>
          </div>
          <div class="progress" style="height:6px;margin-bottom:4px"><i style="width:${wa}%;background:${c.color}"></i></div>
          <div class="progress" style="height:6px;opacity:.45"><i style="width:${wb}%;background:${c.color}"></i></div>
          <div class="tiny muted" style="margin-top:3px">${num(r.a)} مقابل ${num(r.b)}</div>
        </div>`;
      }).join('')}</div>` : `<div class="empty" style="padding:16px 6px"><h3 style="font-size:15px">مفيش مصاريف في الشهرين دول</h3><p>اختار شهرين فيهم عمليات عشان تشوف المقارنة.</p></div>`}
    <div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">تمام</button></div>`);
}

const _renderCore14 = render;
render = function () {
  _renderCore14();
  try {
    if (view !== 'reports') return;
    const root = document.getElementById('view');
    if (!root) return;
    const head = root.querySelector('.section-head');
    if (head && !root.querySelector('[data-act="compare"]')) head.insertAdjacentHTML('afterend', '<div class="section">' + cmpCardHTML() + '</div>');
  } catch (e) { console.error('extras14', e); }
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  switch (el.dataset.act) {
    case 'compare': cmpState = { a: month, b: addMonths(month, -1) }; openCompareSheet(); break;
    case 'cmp-move': {
      const w = el.dataset.w, d = Number(el.dataset.d) || 0;
      const next = addMonths(cmpState[w], d);
      if (next > monthKey()) break;
      cmpState[w] = next;
      openCompareSheet();
      break;
    }
    default: return;
  }
});

/* ============================ حقن الجولة 15: أمان النسخة الاحتياطية ============================ */
const BACKUP_DAYS = 14;

function lastBackupAt() { return Number(state.settings.lastBackupAt) || 0; }
function markBackup() {
  state.settings.lastBackupAt = Date.now();
  state.settings.backupSnoozedAt = 0;
  save();
}
function backupDue() {
  if (state.tx.length < 10) return false;
  const last = lastBackupAt();
  if (!last) return true;
  if (state.settings.backupSnoozedAt && (Date.now() - Number(state.settings.backupSnoozedAt)) < 3 * 86400000) return false;
  return (Date.now() - last) > BACKUP_DAYS * 86400000;
}
function backupAgeLabel() {
  const last = lastBackupAt();
  if (!last) return 'لسه معملتش نسخة احتياطية';
  const days = Math.floor((Date.now() - last) / 86400000);
  if (days <= 0) return 'آخر نسخة احتياطية النهاردة';
  if (days === 1) return 'آخر نسخة احتياطية إمبارح';
  return 'آخر نسخة احتياطية من ' + pl(days, 'يوم', 'يومين', 'أيام', 'يوم');
}

function backupCardHTML() {
  if (!backupDue()) return '';
  return `<div class="card pad" style="margin-bottom:12px">
    <div class="row" style="gap:12px;align-items:flex-start">
      <span style="color:var(--brand)">${ic('save','xl')}</span>
      <div class="grow">
        <b class="small">خد نسخة احتياطية</b>
        <div class="tiny muted" style="margin-top:3px">${esc(backupAgeLabel())} — بياناتك على جهازك بس، ولو مسحت المتصفح مش هترجع إلا من نسخة.</div>
      </div>
    </div>
    <div class="row" style="gap:8px;margin-top:10px">
      <button class="btn grow" data-act="do-backup">${ic('download')} احفظ نسخة</button>
      <button class="btn ghost" data-act="snooze-backup" style="padding:10px 14px">بعدين</button>
    </div>
  </div>`;
}

const _exportJSON15 = exportJSON;
exportJSON = function () {
  _exportJSON15();
  markBackup();
  render();
};
const _importJSON15 = importJSON;
importJSON = function () {
  _importJSON15();
  state.settings.lastBackupAt = Date.now();
  save();
};

const _renderCore15 = render;
render = function () {
  _renderCore15();
  try {
    const root = document.getElementById('view');
    if (!root) return;
    if (view === 'home') {
      const html = backupCardHTML();
      if (!html) return;
      const daily = root.querySelector('.daily-card');
      const anchor = (daily && daily.closest('.section')) || root.querySelector('.section');
      if (anchor) anchor.insertAdjacentHTML('beforebegin', html);
    } else if (view === 'settings') {
      const card = root.querySelector('.card.pad');
      if (card && !card.querySelector('[data-act="backup-info"]')) {
        card.insertAdjacentHTML('beforeend', `<button class="setting" data-act="backup-info"><span class="ic">${ic('save')}</span><span class="tx"><span class="t1">النسخة الاحتياطية</span><span class="t2">${esc(backupAgeLabel())}</span></span><span class="arrow">←</span></button>`);
      }
    }
  } catch (e) { console.error('extras15', e); }
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  switch (el.dataset.act) {
    case 'do-backup': exportJSON(); toast('تم حفظ النسخة على جهازك'); break;
    case 'snooze-backup': state.settings.backupSnoozedAt = Date.now(); save(); render(); toast('هنفكرك بعد 3 أيام'); break;
    case 'backup-info': exportJSON(); break;
    default: return;
  }
});

/* ============================ إقلاع مع القفل ============================ */
const _initCore9 = init;
if (pinStoredRaw()) {
  appBooted = false;
  // حمّل الحالة بصمت لعرض الخلفية تحت القفل
  state = loadState();
  applyTheme();
  showPinLock();
} else {
  appBooted = true;
  _initCore9();
                 }
