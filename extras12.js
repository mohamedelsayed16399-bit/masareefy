/* مصاريفي — وحدات إضافية 12: بحث عربي متسامح */
'use strict';

const AR_DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;

function arNorm(s) {
  return String(s == null ? '' : s)
    .replace(AR_DIACRITICS, '')
    .replace(/\u0640/g, '')
    .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
    .replace(/\u0624/g, '\u0648')
    .replace(/\u0626/g, '\u064A')
    .replace(/\u0621/g, '')
    .replace(/\u0629/g, '\u0647')
    .replace(/\u0649/g, '\u064A')
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0))
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function txHaystack(t) {
  const c = catOf(t);
  const m = METHOD[t.method];
  const amt = round2(Number(t.amount) || 0);
  return arNorm([
    t.note || '',
    c ? c.name : '',
    m ? m.name : '',
    t.date || '',
    String(amt),
    num(amt),
    String(amt).replace(/,/g, '')
  ].join(' '));
}

const _filteredTxns26 = filteredTxns;
filteredTxns = function () {
  const q = arNorm(String(txnFilter.q || '').trim());
  const savedQ = txnFilter.q;
  let base = [];
  txnFilter.q = '';
  try { base = _filteredTxns26(); } finally { txnFilter.q = savedQ; }
  if (!q) return base;
  return base.filter(t => txHaystack(t).indexOf(q) >= 0);
};

function searchHintHTML() {
  const raw = String(txnFilter.q || '').trim();
  if (!raw) return '';
  if (arNorm(raw) === raw.toLowerCase()) return '';
  return 'بندوّر بالشكل المبسّط — بيتجاهل التشكيل واختلاف أ/إ/آ وة/ه والمسافات الزيادة.';
}

function decorate26() {
  if (view !== 'txns') return;
  const root = document.getElementById('view');
  if (!root) return;
  const search = root.querySelector('.search');
  if (!search || root.querySelector('[data-ar-hint]')) return;
  const html = searchHintHTML();
  if (!html) return;
  search.insertAdjacentHTML('afterend', `<div data-ar-hint="1" class="tiny muted" style="margin:-6px 0 12px;padding:0 4px">${html}</div>`);
}

const _render26 = render;
render = function () {
  _render26();
  try { decorate26(); } catch (e) { console.error('extras26 render', e); }
};

window.SEARCH_TEST = { norm: arNorm, hay: txHaystack, filter: filteredTxns };
