/* مصاريفي — وحدات إضافية 36: معادلة المحفظة بتظهر الرصيد النهائي، لابل للرصيد الابتدائي،
   سطر المصروف الثابت بيوم الاستحقاق، شاشة "مفيش نتائج" أنضف، ومقارنة كل بند بالشهر اللي فات */
'use strict';

/* ============ 1) شيت المحافظ: الرصيد النهائي ظاهر + لابل للرصيد الابتدائي ============ */
function x36WalletSweep() {
  const sh = document.querySelector('.sheet');
  if (!sh) return;
  const cards = sh.querySelectorAll('.card.pad');
  for (const card of cards) {
    const inp = card.querySelector('input[data-wallet-start]');
    if (!inp) continue;
    const mid = inp.getAttribute('data-wallet-start');
    let bal = 0;
    try { bal = methodBalance(mid); } catch (e) { bal = 0; }
    if (!card.querySelector('[data-x36="lbl"]')) {
      const row = inp.parentElement || inp;
      row.insertAdjacentHTML('beforebegin', '<div data-x36="lbl" class="tiny muted" style="margin:0 2px 5px;font-weight:700">الرصيد الابتدائي</div>');
    }
    const kids = card.querySelectorAll('.tiny');
    for (const el of kids) {
      const t = (el.textContent || '');
      if (t.indexOf('ابتدائي') !== 0) continue;
      if (t.indexOf('ابتدائي') !== 0) break;
      if (/=\s*الرصيد\s*$/.test(t)) {
        // نكتب "الابتدائي" بدل "ابتدائي" عشان extras22 مايعيدش كتابة السطر تاني (بيتعرف عليه من أول الكلمة)
        el.textContent = 'ال' + t.replace(/=\s*الرصيد\s*$/, '= ' + money(bal));
      }
      break;
    }
  }
}

/* ============ 2) سطر المصروف الثابت: يوم الاستحقاق بدل تكرار اسم البند ============ */
function x36FixedRows() {
  if (typeof view === 'undefined' || view !== 'budget') return;
  const host = document.getElementById('view');
  if (!host) return;
  const rows = host.querySelectorAll('.cat-row');
  for (const row of rows) {
    if (row.dataset.x36) continue;
    const titleEl = row.querySelector('.l1 span');
    const subEl = row.querySelector('.l2 span');
    if (!titleEl || !subEl) continue;
    const title = (titleEl.textContent || '').trim();
    const sub = (subEl.textContent || '').trim();
    const m = sub.match(/^(.*?)\s*·\s*شهريًا$/);
    if (!m) continue;
    const catName = (m[1] || '').trim();
    const fx = (state.fixed || []).find(f => f.title === title);
    if (!fx) continue;
    row.dataset.x36 = '1';
    const day = Number(fx.day) || 1;
    subEl.textContent = (catName && catName !== title ? catName + ' · ' : '') + 'يوم ' + day + ' من الشهر';
  }
}

/* ============ 3) شاشة "مفيش نتائج" في العمليات: زر واحد واضح ============ */
function x36EmptyState() {
  if (typeof view === 'undefined' || view !== 'txns') return;
  const host = document.getElementById('view');
  if (!host) return;
  const empty = host.querySelector('.empty');
  if (!empty) return;
  if (empty.dataset.x36) return;
  empty.dataset.x36 = '1';
  const q = (typeof txnFilter !== 'undefined' && txnFilter.q) ? String(txnFilter.q).trim() : '';
  const btns = [...empty.querySelectorAll('button')];
  const p = empty.querySelector('p');
  if (q) {
    const keep = btns.filter(b => /كل الشهور|امسح البحث/.test(b.innerText));
    btns.forEach(b => { if (keep.indexOf(b) < 0) b.remove(); });
    if (p && txnFilter.all) p.textContent = 'مفيش عملية فيها "' + q + '" في كل الشهور.';
  } else {
    const keep = btns.filter(b => /إضافة عملية/.test(b.innerText));
    btns.forEach(b => { if (keep.indexOf(b) < 0) b.remove(); });
    if (p) p.textContent = 'مفيش عمليات مسجّلة في ' + monthLabel(txnFilter.month) + '.';
  }
}

/* ============ 4) مقارنة كل بند بالشهر اللي فات (في صفحة الميزانية) ============ */
function x36CatSums(key, maxDay) {
  const out = {};
  for (const t of state.tx) {
    if (t.type !== 'expense') continue;
    if (monthOf(t.date) !== key) continue;
    const d = Number(String(t.date).slice(8, 10)) || 0;
    if (maxDay && d > maxDay) continue;
    out[t.cat] = (out[t.cat] || 0) + (Number(t.amount) || 0);
  }
  return out;
}

function x36CompareCats() {
  if (typeof view === 'undefined' || view !== 'budget') return;
  const host = document.getElementById('view');
  if (!host) return;
  const prev = addMonths(month, -1);
  const partial = month === monthKey();
  const cutoff = partial ? daysElapsed(month) : 0;
  let now = {}, before = {};
  try { now = x36CatSums(month, 0); before = x36CatSums(prev, cutoff); } catch (e) { return; }
  const rows = host.querySelectorAll('.cat-row');
  for (const row of rows) {
    if (row.dataset.x36c) continue;
    const l1 = row.querySelector('.l1 span');
    const l2 = row.querySelector('.l2');
    if (!l1 || !l2) continue;
    if (!row.querySelector('.progress')) continue;
    const name = (l1.textContent || '').replace(/\(.*?\)/g, '').trim();
    let id = null;
    for (const key of Object.keys(CAT)) { if (CAT[key].name === name) { id = key; break; } }
    if (!id) continue;
    const cur = Number(now[id]) || 0;
    const was = Number(before[id]) || 0;
    const pctSpan = l2.lastElementChild;
    if (!pctSpan || !/٪/.test(pctSpan.textContent || '')) continue;
    row.dataset.x36c = '1';
    const base = pctSpan.textContent.trim();
    if (!was) {
      pctSpan.innerHTML = base + ' <span class="tiny" style="opacity:.65">· أول شهر</span>';
      continue;
    }
    const d = Math.round(((cur - was) / was) * 100);
    if (!isFinite(d)) continue;
    const up = d > 0;
    const flat = Math.abs(d) < 3;
    const col = flat ? 'var(--muted)' : (up ? 'var(--danger)' : 'var(--ok)');
    const arrow = flat ? '=' : (up ? '▲' : '▼');
    pctSpan.innerHTML = base + ' <span class="tiny" style="color:' + col + ';font-weight:700">· ' + arrow + ' ' + Math.abs(d) + '٪</span>';
  }
  // footnote
  if (!host.querySelector('[data-x36="cmpnote"]')) {
    const card = host.querySelector('.cat-row');
    const wrap = card ? card.closest('.card') : null;
    if (wrap) {
      wrap.insertAdjacentHTML('afterend', '<div class="footer-note" data-x36="cmpnote" style="margin-top:6px">مقارنة بالشهر اللي فات' + (partial ? ' — بنفس عدد أيام الشهر (' + pl(cutoff, 'يوم', 'يومين', 'أيام', 'يوم') + ')' : '') + '</div>');
    }
  }
}

/* ============ التشغيل ============ */
function x36Decorate() {
  try { x36FixedRows(); } catch (e) { }
  try { x36EmptyState(); } catch (e) { }
  try { x36CompareCats(); } catch (e) { }
  try { x36WalletSweep(); } catch (e) { }
}

/* متابعة تغييرات الشيت: extras22 بيعيد كتابة السطر، فبنصلّحه بعدها */
(function () {
  function arm() {
    const body = document.getElementById('sheetBody');
    if (!body) return setTimeout(arm, 400);
    let t = null;
    new MutationObserver(function () {
      if (t) clearTimeout(t);
      t = setTimeout(function () { try { x36WalletSweep(); } catch (e) { } }, 60);
    }).observe(body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arm);
  else arm();
})();

const x36BaseRender = render;
render = function () {
  x36BaseRender();
  x36Decorate();
};

document.addEventListener('click', () => {
  [150, 450, 900, 1600].forEach(ms => setTimeout(() => { try { x36WalletSweep(); } catch (e) { } }, ms));
}, true);

window.X36 = { wallet: x36WalletSweep, fixed: x36FixedRows, empty: x36EmptyState, compare: x36CompareCats };
