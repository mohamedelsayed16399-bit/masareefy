/* مصاريفي — تطبيق مصاريف وميزانية، يعمل بدون إنترنت */
'use strict';

/* ============================ ثوابت ============================ */
const STORE_KEY = 'masareefy.v1';
const SW_VERSION = 'masareefy-v1';

/* ============================ أيقونات SVG ============================ */
const ICONS = {
  food: '<path d="M8 3.2v6.4M5.6 3.2v3.9a2.4 2.4 0 0 0 4.8 0V3.2M8 9.6V20.8"/><path d="M16.8 3.2c-1.6 2.2-2.4 4.2-2.4 6.1 0 1.5.8 2.3 2.4 2.3v9.2"/>',
  transport: '<rect x="3.8" y="4.2" width="16.4" height="12.2" rx="3"/><path d="M3.8 11.2h16.4M7 16.4v3.4M17 16.4v3.4"/><circle cx="8" cy="13.8" r=".9"/><circle cx="16" cy="13.8" r=".9"/>',
  bills: '<path d="M6.2 3.4h11.6v17.2l-2.9-1.8-2.9 1.8-2.9-1.8-2.9 1.8z"/><path d="M9.2 8.2h5.6M9.2 11.6h5.6"/>',
  rent: '<path d="M3.6 10.7 12 3.4l8.4 7.3v9.2a1 1 0 0 1-1 1H4.6a1 1 0 0 1-1-1z"/><path d="M9.6 20.9v-5.8h4.8v5.8"/>',
  health: '<path d="M12 20.4S4.6 16 4.6 10.9A4.1 4.1 0 0 1 12 8.1a4.1 4.1 0 0 1 7.4 2.8c0 5.1-7.4 9.5-7.4 9.5z"/>',
  education: '<path d="M4.2 4.6h5.6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-1.5H4.2z"/><path d="M19.8 4.6h-5.6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-1.5h5.6z"/>',
  fun: '<rect x="2.6" y="7.2" width="18.8" height="10.6" rx="4.6"/><path d="M8.1 10.4v4M6.1 12.4h4"/><circle cx="16.2" cy="11.2" r=".9"/><circle cx="18.4" cy="13.6" r=".9"/>',
  clothes: '<path d="M8.6 3.2 4 5.9l1.7 3.3 2.3-1v12.6h8V8.2l2.3 1L20 5.9l-4.6-2.7a3.4 3.4 0 0 1-6.8 0z"/>',
  shopping: '<path d="M5.6 8.2h12.8l-1 12.6H6.6z"/><path d="M9.1 8.2V6.4a2.9 2.9 0 0 1 5.8 0v1.8"/>',
  family: '<rect x="3.6" y="9" width="16.8" height="3.8" rx="1.1"/><path d="M5.6 12.8v7.8h12.8v-7.8M12 9v11.6"/><path d="M12 9c-.9-3.4-4.2-3.4-4.2-1.3S12 9 12 9zm0 0c.9-3.4 4.2-3.4 4.2-1.3S12 9 12 9z"/>',
  debts: '<rect x="3" y="5.6" width="18" height="12.8" rx="3"/><path d="M3 10.2h18M7 14.8h4.2"/>',
  other: '<circle cx="6.4" cy="12" r="1.25"/><circle cx="12" cy="12" r="1.25"/><circle cx="17.6" cy="12" r="1.25"/>',
  salary: '<rect x="3" y="7.6" width="18" height="12.4" rx="3"/><path d="M9 7.6V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.6M3 12.6h18"/>',
  freelance: '<rect x="4.4" y="4.8" width="15.2" height="10.6" rx="2"/><path d="M2.4 19.2h19.2"/>',
  bonus: '<path d="M8.2 3.8h7.6v4.4a3.8 3.8 0 0 1-7.6 0z"/><path d="M8.2 5.1H5.4v1.4a3 3 0 0 0 3 3M15.8 5.1h2.8v1.4a3 3 0 0 1-3 3M12 12.2v4.6M9.6 20.2h4.8M10.2 16.8h3.6"/>',
  gift: '<rect x="3.6" y="9" width="16.8" height="3.8" rx="1.1"/><path d="M5.6 12.8v7.8h12.8v-7.8M12 9v11.6"/><path d="M12 9c-.9-3.4-4.2-3.4-4.2-1.3S12 9 12 9zm0 0c.9-3.4 4.2-3.4 4.2-1.3S12 9 12 9z"/>',
  otherin: '<circle cx="12" cy="12" r="8.4"/><path d="M12 8.4v7.2M8.4 12h7.2"/>',
  alert: '<path d="M12 3.8 21 20H3z"/><path d="M12 9.6v4.2"/><circle cx="12" cy="17" r=".9"/>',
  bell: '<path d="M18 15.6V10a6 6 0 1 0-12 0v5.6L4.4 18h15.2z"/><path d="M9.6 18a2.4 2.4 0 0 0 4.8 0"/>',
  trend: '<path d="M3.6 16.4 9 11l3.4 3.2 7.4-7.4"/><path d="M14.6 6.8h5.2v5.2"/>',
  trendUp: '<path d="M3.6 17.4 9 12l3.4 3.2 7.4-7.4"/><path d="M14.8 7.8h5v5"/>',
  trendDown: '<path d="M3.6 6.6 9 12l3.4-3.2 7.4 7.4"/><path d="M14.8 16.2h5v-5"/>',
  target: '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r=".9"/>',
  bank: '<path d="M3.6 9.4 12 4l8.4 5.4"/><path d="M5.4 9.4v9.2M9.8 9.4v9.2M14.2 9.4v9.2M18.6 9.4v9.2M3.6 18.6h16.8"/>',
  leaf: '<path d="M20 4c0 9-5.2 12.6-10.4 12.6A5.6 5.6 0 0 1 4 11C4 6.4 9.6 4 20 4z"/><path d="M4 20c2.4-4.6 5.4-7.6 9.6-9.6"/>',
  receipt: '<path d="M6.2 3.4h11.6v17.2l-2.9-1.8-2.9 1.8-2.9-1.8-2.9 1.8z"/><path d="M9.2 8.2h5.6M9.2 11.6h5.6"/>',
  chart: '<path d="M4.4 20V10.4M12 20V4.6M19.6 20v-6.4"/><path d="M2.6 20h18.8"/>',
  search: '<circle cx="11" cy="11" r="6.8"/><path d="M20 20l-3.6-3.6"/>',
  wallet: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18"/><circle cx="16.8" cy="14.4" r="1.1"/>',
  moon: '<path d="M20 14.4A8.4 8.4 0 0 1 9.6 4 8.4 8.4 0 1 0 20 14.4z"/>',
  file: '<path d="M6 3.4h7.4L19 9v11.6H6z"/><path d="M13.2 3.4V9H19"/>',
  save: '<path d="M4.4 4.4h11.2l4 4v11.2H4.4z"/><path d="M8 4.4v5h7v-5M8 19.6v-6h8v6"/>',
  download: '<path d="M12 3.6v11"/><path d="M7.6 10.4 12 14.8l4.4-4.4"/><path d="M4.4 19.6h15.2"/>',
  trash: '<path d="M4.6 6.6h14.8M9.4 6.6V4.4h5.2v2.2"/><path d="M6.6 6.6l1 13.4h8.8l1-13.4"/><path d="M10.4 10.4v6M13.6 10.4v6"/>',
  phone: '<rect x="6.6" y="2.6" width="10.8" height="18.8" rx="2.6"/><path d="M10.6 18.4h2.8"/>',
  share: '<circle cx="6" cy="12" r="2.4"/><circle cx="17.4" cy="6.2" r="2.4"/><circle cx="17.4" cy="17.8" r="2.4"/><path d="M8.2 10.8l7-3.4M8.2 13.2l7 3.4"/>',
  lock: '<rect x="4.8" y="10.4" width="14.4" height="9.8" rx="2.4"/><path d="M8.2 10.4V7.8a3.8 3.8 0 0 1 7.6 0v2.6"/>',
  info: '<circle cx="12" cy="12" r="8.4"/><path d="M12 11v5.2"/><circle cx="12" cy="8" r=".9"/>',
  sparkles: '<path d="M11 3.4l1.7 5.1 5.1 1.7-5.1 1.7L11 17l-1.7-5.1L4.2 10.2l5.1-1.7z"/><path d="M18.2 15.6l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
  edit: '<path d="M4.4 19.6h4l10-10a2.5 2.5 0 0 0-3.5-3.5l-10 10z"/><path d="M14.2 7.6l2.8 2.8"/>',
  plus: '<path d="M12 5.4v13.2M5.4 12h13.2"/>',
  calendar: '<rect x="3.6" y="5.4" width="16.8" height="15" rx="2.6"/><path d="M3.6 10h16.8M8 3.4v4M16 3.4v4"/>',
  calc: '<rect x="4.6" y="3.4" width="14.8" height="17.2" rx="2.4"/><path d="M8 7.4h8M8 11.4h.1M12 11.4h.1M16 11.4h.1M8 15.4h.1M12 15.4h.1M16 15.4h.1M8 19.2h8"/>',
  check: '<path d="M5 12.6l4.4 4.4L19 7.4"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>'
};
function ic(name, cls) {
  return '<svg class="ci' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || ICONS.other) + '</svg>';
}

const EXPENSE_CATS = [
  { id: 'food',      name: 'أكل وشرب',    icon: 'food',      color: '#F97316' },
  { id: 'transport', name: 'مواصلات',      icon: 'transport', color: '#3B82F6' },
  { id: 'bills',     name: 'فواتير',        icon: 'bills',     color: '#8B5CF6' },
  { id: 'rent',      name: 'إيجار',         icon: 'rent',      color: '#0EA5E9' },
  { id: 'health',    name: 'صحة',           icon: 'health',    color: '#EF4444' },
  { id: 'education', name: 'تعليم',         icon: 'education', color: '#14B8A6' },
  { id: 'fun',       name: 'ترفيه',         icon: 'fun',       color: '#EC4899' },
  { id: 'clothes',   name: 'ملابس',         icon: 'clothes',   color: '#A855F7' },
  { id: 'shopping',  name: 'مشتريات',       icon: 'shopping',  color: '#F59E0B' },
  { id: 'family',    name: 'أهل ومناسبات',  icon: 'family',    color: '#22C55E' },
  { id: 'debts',     name: 'أقساط وديون',   icon: 'debts',     color: '#64748B' },
  { id: 'other',     name: 'أخرى',          icon: 'other',     color: '#94A3B8' }
];
const INCOME_CATS = [
  { id: 'salary',   name: 'راتب',       icon: 'salary',   color: '#16A34A' },
  { id: 'freelance',name: 'شغل حر',     icon: 'freelance',color: '#0D9488' },
  { id: 'bonus',    name: 'مكافأة',     icon: 'bonus',    color: '#CA8A04' },
  { id: 'gift',     name: 'هدية',       icon: 'gift',     color: '#DB2777' },
  { id: 'otherin',  name: 'دخل آخر',    icon: 'otherin',  color: '#6B7280' }
];
const ALL_CATS = [...EXPENSE_CATS, ...INCOME_CATS];
const CAT = Object.fromEntries(ALL_CATS.map(c => [c.id, c]));
const METHODS = [
  { id: 'cash',  name: 'كاش' },
  { id: 'card',  name: 'بطاقة' },
  { id: 'wallet',name: 'محفظة إلكترونية' },
  { id: 'other', name: 'أخرى' }
];
const METHOD = Object.fromEntries(METHODS.map(m => [m.id, m]));
const MONTHS_AR = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const DAYS_AR = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];

/* ============================ أدوات ============================ */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const uid = () => 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

const nf0 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
function num(n) {
  const v = Number(n) || 0;
  return Math.abs(v) >= 1000 ? nf0.format(v) : nf2.format(v);
}
function money(n) { return num(n) + ' ج.م'; }
function pct(n) { return Math.round(Number(n) || 0) + '٪'; }
function shortMoney(n) {
  const v = Math.abs(Number(n) || 0);
  if (v >= 1000000) return (v / 1000000).toFixed(v % 1000000 === 0 ? 0 : 1) + ' مليون';
  if (v >= 1000) return (v / 1000).toFixed(v % 1000 === 0 ? 0 : 1) + ' ألف';
  return nf0.format(v);
}
function todayStr(d = new Date()) {
  const t = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return t.toISOString().slice(0, 10);
}
function monthOf(dateStr) { return String(dateStr).slice(0, 7); }
function parseDate(dateStr) { const [y, m, d] = String(dateStr).split('-').map(Number); return new Date(y, m - 1, d); }
function monthKey(d = new Date()) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
function addMonths(key, delta) {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
}
function monthLabel(key) {
  const [y, m] = key.split('-').map(Number);
  return MONTHS_AR[m - 1] + ' ' + y;
}
function monthLabelShort(key) {
  const [y, m] = key.split('-').map(Number);
  return MONTHS_AR[m - 1].slice(0, 4) + ' ' + String(y).slice(2);
}
function daysInMonth(key) {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}
function daysElapsed(key) {
  const now = monthKey();
  if (key < now) return daysInMonth(key);
  if (key > now) return 0;
  return new Date().getDate();
}
function dayLabel(dateStr) {
  const d = parseDate(dateStr);
  const t = parseDate(todayStr());
  const diff = Math.round((t - d) / 86400000);
  if (diff === 0) return 'اليوم';
  if (diff === 1) return 'أمس';
  return DAYS_AR[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS_AR[d.getMonth()];
}
function vibrate(ms = 12) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} }

/* ============================ الحالة والتخزين ============================ */
function defaultState() {
  return {
    v: 1,
    createdAt: new Date().toISOString(),
    settings: { income: 0, name: '', theme: 'auto', onboarded: false, installDismissed: false },
    tx: [],
    budgets: {},
    fixed: [],
    goals: [],
    monthIncome: {}
  };
}
let state = defaultState();
let view = 'home';
let month = monthKey();
let txnFilter = { q: '', type: 'all', cat: 'all', month: monthKey(), all: false };

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaultState();
    const data = JSON.parse(raw);
    const base = defaultState();
    return {
      ...base, ...data,
      settings: { ...base.settings, ...(data.settings || {}) },
      tx: Array.isArray(data.tx) ? data.tx : [],
      budgets: data.budgets && typeof data.budgets === 'object' ? data.budgets : {},
      fixed: Array.isArray(data.fixed) ? data.fixed : [],
      goals: Array.isArray(data.goals) ? data.goals : [],
      monthIncome: data.monthIncome && typeof data.monthIncome === 'object' ? data.monthIncome : {}
    };
  } catch (e) {
    console.error('load failed', e);
    return defaultState();
  }
}
let saveTimer = null;
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
  catch (e) { toast('تعذّر الحفظ على الجهاز'); }
}
function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(save, 150); }

/* ============================ حسابات ============================ */
function txOfMonth(key, type) {
  return state.tx.filter(t => monthOf(t.date) === key && (!type || t.type === type));
}
function totals(key) {
  let inc = 0, exp = 0;
  for (const t of state.tx) {
    if (monthOf(t.date) !== key) continue;
    if (t.type === 'income') inc += Number(t.amount) || 0;
    else exp += Number(t.amount) || 0;
  }
  return { inc, exp, balance: inc - exp };
}
function monthIncome(key) {
  if (state.monthIncome[key] != null) return Number(state.monthIncome[key]) || 0;
  return Number(state.settings.income) || 0;
}
function spendByCat(key, type = 'expense') {
  const map = {};
  for (const t of state.tx) {
    if (monthOf(t.date) !== key || t.type !== type) continue;
    map[t.cat] = (map[t.cat] || 0) + (Number(t.amount) || 0);
  }
  return map;
}
function budgetTotal() {
  return Object.values(state.budgets).reduce((a, b) => a + (Number(b) || 0), 0);
}
function catOf(t) { return CAT[t.cat] || (t.type === 'income' ? INCOME_CATS[INCOME_CATS.length - 1] : EXPENSE_CATS[EXPENSE_CATS.length - 1]); }

/* ============================ واجهة: توست وشيت ============================ */
let toastTimer = null;
let toastActFn = null;
function toast(msg) {
  const el = $('#toast');
  toastActFn = null;
  el.classList.remove('act');
  el.textContent = msg;
  el.hidden = false;
  requestAnimationFrame(() => el.classList.add('show'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => { el.hidden = true; }, 220);
  }, 2400);
}
function toastAction(msg, label, fn) {
  const el = $('#toast');
  el.innerHTML = `<span>${esc(msg)}</span><button class="toast-act" id="toastAct" type="button">${esc(label)}</button>`;
  el.hidden = false;
  el.classList.add('act');
  requestAnimationFrame(() => el.classList.add('show'));
  toastActFn = fn;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('show');
    toastActFn = null;
    setTimeout(() => { el.hidden = true; el.innerHTML = ''; }, 240);
  }, 6000);
}
function openSheet(html, opts = {}) {
  const sheet = $('#sheet'), back = $('#backdrop');
  $('#sheetBody').innerHTML = html;
  sheet.hidden = false; back.hidden = false;
  document.body.style.overflow = 'hidden';
  sheet.scrollTop = 0;
  const first = sheet.querySelector('[data-autofocus]');
  if (first) setTimeout(() => { try { first.focus(); } catch (e) {} }, 60);
  if (opts.onOpen) opts.onOpen(sheet);
}
function closeSheet() {
  const sheet = $('#sheet'), back = $('#backdrop');
  if (sheet.hidden) return;
  sheet.hidden = true; back.hidden = true;
  document.body.style.overflow = '';
  $('#sheetBody').innerHTML = '';
}
function sheetHeader(title, sub) {
  return `<div class="sheet-head">
    <div><h2 id="sheetTitle">${esc(title)}</h2>${sub ? `<div class="small muted" style="margin-top:2px">${esc(sub)}</div>` : ''}</div>
    <button class="x" data-close aria-label="إغلاق"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  </div>`;
}

/* ============================ الثيم ============================ */
function applyTheme() {
  const t = state.settings.theme;
  const dark = t === 'dark' || (t === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  const meta = $('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#08211C' : '#0B3B34');
}

/* ============================ الرئيسية ============================ */
function heroHTML() {
  const t = totals(month);
  const inc = monthIncome(month) || t.inc;
  const hasIncome = inc > 0;
  const remaining = inc - t.exp;
  const usedPct = hasIncome ? clamp((t.exp / inc) * 100, 0, 999) : 0;
  const isCur = month === monthKey();
  const sub = hasIncome
    ? (remaining >= 0
        ? `صرفت ${pct(usedPct)} من دخل الشهر · ${isCur ? 'باقي ' + (daysInMonth(month) - daysElapsed(month)) + ' يوم' : 'شهر منتهي'}`
        : `تجاوزت دخلك بـ ${money(Math.abs(remaining))}`)
    : (t.exp > 0 ? 'حدّد دخلك الشهر ده عشان تعرف المتبقي' : 'ابدأ بتسجيل أول مصروف أو دخل');
  return `
  <header class="hero">
    <div class="hero-top">
      <div class="brand">
        <span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18"/><circle cx="17" cy="14.5" r="1.2" fill="#fff" stroke="none"/></svg></span>
        مصاريفي
      </div>
      <div class="hero-actions">
        <button class="icon-btn" data-act="go-settings" aria-label="الإعدادات">
          <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.55-1.11 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.55 1z"/></svg>
        </button>
      </div>
    </div>
    <div class="month-nav">
      <button data-act="prev-month" aria-label="الشهر السابق"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
      <div class="month-label" aria-live="polite">${monthLabel(month)}</div>
      <button data-act="next-month" aria-label="الشهر التالي" ${month >= monthKey() ? 'disabled' : ''}><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
    </div>
    <div class="hero-balance">
      <div class="cap">${hasIncome ? 'المتبقي من دخل الشهر' : 'إجمالي المصروف'}</div>
      <div class="amount">${hasIncome ? num(remaining) : num(t.exp)}<small>ج.م</small></div>
      <div class="sub">${esc(sub)}</div>
    </div>
    <div class="hero-split">
      <div class="hero-chip">
        <span class="dot" style="background:#7BE3C4"></span>
        <div><div class="lbl">الدخل</div><div class="val">${num(hasIncome ? inc : t.inc)}</div></div>
      </div>
      <div class="hero-chip">
        <span class="dot" style="background:#F5C563"></span>
        <div><div class="lbl">المصروف</div><div class="val">${num(t.exp)}</div></div>
      </div>
    </div>
    ${hasIncome ? `<div class="hero-progress">
      <div class="bar"><i style="width:${clamp(usedPct, 2, 100)}%"></i></div>
      <div class="meta"><span>${pct(usedPct)} مستخدم</span><span>${num(Math.max(remaining, 0))} ج.م متاح</span></div>
    </div>` : ''}
  </header>`;
}

function insightsFor(key) {
  const t = totals(key);
  const inc = monthIncome(key) || t.inc;
  const elapsed = Math.max(daysElapsed(key), 1);
  const dim = daysInMonth(key);
  const byCat = spendByCat(key);
  const prevKey = addMonths(key, -1);
  const prev = totals(prevKey);
  const out = [];

  // تجاوز ميزانية
  const overCats = EXPENSE_CATS.filter(c => state.budgets[c.id] > 0 && (byCat[c.id] || 0) > state.budgets[c.id]);
  if (overCats.length) {
    const c = overCats[0];
    out.push({ tone: 'bad', icon: 'alert', title: 'تجاوزت ميزانية ' + c.name, text: `صرفت <b>${money(byCat[c.id])}</b> من أصل <b>${money(state.budgets[c.id])}</b>. ${overCats.length > 1 ? 'وفي ' + (overCats.length - 1) + ' بنود تانية تجاوزت كمان.' : 'خفّف الصرف فيه باقي الشهر.'}` });
  }
  // قرب الميزانية
  const nearCats = EXPENSE_CATS.filter(c => state.budgets[c.id] > 0 && (byCat[c.id] || 0) <= state.budgets[c.id] && (byCat[c.id] || 0) >= state.budgets[c.id] * 0.85);
  if (nearCats.length) {
    const c = nearCats[0];
    out.push({ tone: 'warn', icon: 'bell', title: 'قربت من حد ' + c.name, text: `فاضل <b>${money(state.budgets[c.id] - byCat[c.id])}</b> بس في الميزانية.` });
  }
  // توقع نهاية الشهر
  if (inc > 0 && elapsed >= 3 && t.exp > 0) {
    const projected = Math.round((t.exp / elapsed) * dim);
    const diff = projected - inc;
    if (diff > inc * 0.05) {
      out.push({ tone: 'bad', icon: 'trend', title: 'بالمعدل ده هتتجاوز دخلك', text: `متوقع تصرف <b>${money(projected)}</b> بنهاية الشهر، أكتر من دخلك بـ <b>${money(diff)}</b>. قلّل مصروف اليوم لـ <b>${money(Math.max((inc - t.exp) / Math.max(dim - elapsed, 1), 0))}</b>.` });
    } else {
      out.push({ tone: 'good', icon: 'target', title: 'أنت في السليم', text: `بالمعدل الحالي متوقع تصرف <b>${money(projected)}</b> بنهاية الشهر، وفاضل لك <b>${money(Math.round(Math.max(inc - projected, 0)))}</b>.` });
    }
  }
  // أعلى بند
  const top = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
  if (top && t.exp > 0) {
    const c = CAT[top[0]] || CAT.other;
    out.push({ tone: '', icon: c.icon, title: 'أكبر بند: ' + c.name, text: `<b>${money(top[1])}</b> يعني <b>${pct((top[1] / t.exp) * 100)}</b> من مصروف الشهر.` });
  }
  // مقارنة بالشهر الماضي
  if (prev.exp > 0 && t.exp > 0) {
    const ch = ((t.exp - prev.exp) / prev.exp) * 100;
    const up = ch > 0;
    out.push({
      tone: Math.abs(ch) < 3 ? 'good' : (up ? 'warn' : 'good'),
      icon: up ? 'trendUp' : 'trendDown',
      title: up ? 'صرفت أكتر من الشهر اللي فات' : 'صرفت أقل من الشهر اللي فات',
      text: `${up ? 'زيادة' : 'توفير'} <b>${pct(Math.abs(ch))}</b> مقارنة بـ <b>${money(prev.exp)}</b> في ${monthLabel(prevKey)}.`
    });
  }
  // معدل الادخار
  if (inc > 0 && elapsed >= 2) {
    const saved = inc - t.exp;
    const rate = (saved / inc) * 100;
    out.push({ tone: rate >= 20 ? 'good' : (rate < 0 ? 'bad' : ''), icon: 'bank', title: 'معدل الادخار', text: rate >= 0 ? `وفّرت <b>${pct(rate)}</b> من دخلك (${money(saved)}).` : `صرفت أكتر من دخلك بـ <b>${money(Math.abs(saved))}</b>.` });
  }
  // أيام بدون صرف
  if (elapsed >= 5 && t.exp > 0) {
    const spendDays = new Set(txOfMonth(key, 'expense').map(x => x.date)).size;
    const free = elapsed - spendDays;
    if (free > 0) out.push({ tone: 'good', icon: 'leaf', title: free + ' يوم من غير صرف', text: `من أصل ${elapsed} يوم عدّوا. استمر كده وهتوفر أكتر.` });
  }
  // أكبر عملية
  const big = txOfMonth(key, 'expense').sort((a, b) => b.amount - a.amount)[0];
  if (big) {
    const c = catOf(big);
    out.push({ tone: '', icon: 'receipt', title: 'أكبر عملية', text: `<b>${money(big.amount)}</b> — ${esc(big.note || c.name)} (${c.name}).` });
  }
  return out.slice(0, 6);
}

function donutHTML(key) {
  const byCat = spendByCat(key);
  const entries = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((a, [, v]) => a + v, 0);
  if (!total) {
    return `<div class="card pad"><div class="empty" style="padding:14px 6px">
      <div class="art">${ic('chart','xl')}</div><h3>مفيش مصاريف الشهر ده</h3>
      <p>سجّل أول مصروف وهتشوف هنا توزيع فلوسك على البنود.</p>
      <button class="btn soft" data-act="add">${ic('plus')} سجّل مصروف</button></div></div>`;
  }
  const C = 2 * Math.PI * 52;
  let acc = 0;
  const top = entries.slice(0, 5);
  const restVal = entries.slice(5).reduce((a, [, v]) => a + v, 0);
  const items = top.map(([id, v]) => ({ id, name: (CAT[id] || CAT.other).name, color: (CAT[id] || CAT.other).color, v }));
  if (restVal > 0) items.push({ id: '_rest', name: 'باقي البنود', color: '#94A3B8', v: restVal });
  const segs = items.map(it => {
    const len = (it.v / total) * C;
    const el = `<circle r="52" cx="66" cy="66" stroke="${it.color}" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-acc).toFixed(2)}"></circle>`;
    acc += len;
    return el;
  }).join('');
  const legend = items.slice(0, 4).map(it => `
    <div class="legend-row">
      <span class="dot" style="background:${it.color}"></span>
      <span class="nm">${esc(it.name)}</span>
      <span class="vl">${shortMoney(it.v)}</span>
      <span class="pc">${pct((it.v / total) * 100)}</span>
    </div>`).join('');
  return `<div class="card pad">
    <div class="donut-wrap">
      <div class="donut" role="img" aria-label="توزيع المصاريف على البنود">
        <svg viewBox="0 0 132 132">
          <circle r="52" cx="66" cy="66" stroke="var(--bg-2)"></circle>
          ${segs}
        </svg>
        <div class="center"><b>${shortMoney(total)}</b><span>المصروف</span></div>
      </div>
      <div class="legend">${legend}
        ${items.length > 4 ? `<div class="legend-row"><span class="dot" style="background:#CBD5E1"></span><span class="nm">باقي البنود</span><span class="vl">${shortMoney(items.slice(4).reduce((a, i) => a + i.v, 0))}</span></div>` : ''}
      </div>
    </div>
  </div>`;
}

function budgetPreviewHTML(key) {
  const byCat = spendByCat(key);
  const rows = EXPENSE_CATS.filter(c => state.budgets[c.id] > 0)
    .map(c => ({ c, limit: state.budgets[c.id], spent: byCat[c.id] || 0, p: clamp(((byCat[c.id] || 0) / state.budgets[c.id]) * 100, 0, 100) }))
    .sort((a, b) => b.p - a.p).slice(0, 3);
  if (!rows.length) {
    return `<div class="card pad">
      <div class="row" style="gap:12px">
        <div style="color:var(--brand)">${ic('target','xl')}</div>
        <div class="grow"><b style="font-size:13.5px">حدّد ميزانية لبنودك</b>
        <div class="small muted">لما تحدد حد للصرف في كل بند، التطبيق ينبهك قبل ما تتجاوزه.</div></div>
        <button class="btn sm soft" data-act="go-budget">ابدأ</button>
      </div></div>`;
  }
  return `<div class="card pad">${rows.map(r => `
    <div style="margin-bottom:12px">
      <div class="row" style="justify-content:space-between;margin-bottom:6px">
        <div class="row" style="gap:7px"><span>${ic(r.c.icon)}</span><b style="font-size:12.5px">${esc(r.c.name)}</b></div>
        <div class="small muted tnum">${num(r.spent)} / ${num(r.limit)}</div>
      </div>
      <div class="progress"><i class="${r.p >= 100 ? 'over' : (r.p >= 85 ? 'warn' : '')}" style="width:${r.p}%"></i></div>
    </div>`).join('')}
    <button class="link small" data-act="go-budget" style="font-weight:700;color:var(--brand)">كل الميزانيات ←</button>
  </div>`;
}

function recentTxHTML(key) {
  const list = txOfMonth(key).sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 5);
  if (!list.length) return '';
  return `<div class="section">
    <div class="section-head"><h2>آخر العمليات</h2><button class="link" data-act="go-txns">الكل ←</button></div>
    <div class="tx-list">${list.map(txRowHTML).join('')}</div>
  </div>`;
}

function txRowHTML(t) {
  const c = catOf(t);
  const isInc = t.type === 'income';
  return `<button class="tx" data-act="edit-tx" data-id="${t.id}">
    <span class="avatar" style="background:${c.color}1A">${ic(c.icon)}</span>
    <span class="body">
      <span class="t1">${esc(t.note || c.name)}</span>
      <span class="t2">${c.name} · ${dayLabel(t.date)}${t.method ? ' · ' + METHOD[t.method].name : ''}</span>
    </span>
    <span class="amt ${isInc ? 'income' : ''}">${isInc ? '+' : '−'}${num(t.amount)}</span>
  </button>`;
}

function installBannerHTML() {
  if (state.settings.installDismissed || window.matchMedia('(display-mode: standalone)').matches) return '';
  if (!deferredPrompt) return '';
  return `<div class="install-banner">
    <span class="em">${ic('phone','xl')}</span>
    <div class="grow"><b>ثبّت مصاريفي على جهازك</b><p>يفتح من الشاشة الرئيسية ويشتغل بدون نت.</p></div>
    <button class="btn" data-act="install">تثبيت</button>
  </div>`;
}

function insightCardHTML(i) {
  return `<div class="insight ${i.tone}">
    <span class="ico">${ic(i.icon)}</span>
    <div><h3>${esc(i.title)}</h3><p>${i.text}</p></div>
  </div>`;
}


function dailyAllowHTML(key) {
  if (key !== monthKey()) return '';
  const t = totals(key);
  const inc = monthIncome(key) || t.inc;
  const total = budgetTotal();
  const cap = total > 0 ? total : inc;
  if (!cap) return '';
  const left = Math.max(cap - t.exp, 0);
  const dim = daysInMonth(key);
  const elapsed = daysElapsed(key);
  const daysLeft = Math.max(dim - elapsed, 0);
  const perDay = daysLeft > 0 ? left / daysLeft : left;
  const todaySpent = state.tx.filter(x => x.type === 'expense' && x.date === todayStr()).reduce((a, x) => a + x.amount, 0);
  const p = perDay > 0 ? clamp((todaySpent / perDay) * 100, 0, 100) : (todaySpent > 0 ? 100 : 0);
  const cls = p >= 100 ? 'over' : (p >= 80 ? 'warn' : '');
  return `<div class="card pad daily-card">
    <div class="row" style="justify-content:space-between;align-items:flex-start">
      <div>
        <div class="tiny muted" style="font-weight:700">مصروف اليوم المتاح</div>
        <div class="daily-val tnum">${num(Math.round(perDay))} <small>ج.م</small></div>
      </div>
      <div class="daily-ico">${ic('target')}</div>
    </div>
    <div class="progress" style="margin-top:10px"><i class="${cls}" style="width:${p}%"></i></div>
    <div class="row" style="justify-content:space-between;margin-top:7px">
      <span class="tiny muted">صرفت النهاردة ${money(todaySpent)}</span>
      <span class="tiny ${todaySpent > perDay ? 'tone-bad' : 'muted'}">${daysLeft > 0 ? 'فاضل ' + daysLeft + ' يوم' : 'آخر يوم في الشهر'}</span>
    </div>
    <div class="tiny muted" style="margin-top:6px">محسوب على ${total > 0 ? 'ميزانيتك' : 'دخلك'} المتبقي (${money(left)})</div>
  </div>`;
}

function renderHome() {
  const key = month;
  return `${heroHTML()}
  <main class="page">
    ${installBannerHTML()}
    ${dailyAllowHTML(key) ? `<div class="section">${dailyAllowHTML(key)}</div>` : ''}
    ${dueFixedHTML() ? `<div class="section">${dueFixedHTML()}</div>` : ''}
    ${weekCardHTML() ? `<div class="section">${weekCardHTML()}</div>` : ''}
    ${goalsStripHTML() ? `<div class="section">${goalsStripHTML()}</div>` : ''}
    ${recurringHTML() ? `<div class="section">${recurringHTML()}</div>` : ''}
    <div class="section">
      <div class="section-head"><h2>ملاحظات ذكية</h2>${insightsFor(key).length > 2 ? `<button class="link" data-act="all-insights">كل الملاحظات ←</button>` : '<span class="tiny muted">بتتحسب من بياناتك</span>'}</div>
      ${insightsFor(key).length ? `<div class="insights">${insightsFor(key).slice(0, 2).map(insightCardHTML).join('')}</div>` : `<div class="card pad small muted">سجّل عملياتك أول بأول، وهنا هتلاقي تحليل لمصاريفك ونصايح توفر.</div>`}
    </div>
    <div class="section">
      <div class="section-head"><h2>توزيع المصاريف</h2><button class="link" data-act="go-reports">تقرير ←</button></div>
      ${donutHTML(key)}
    </div>
    <div class="section">
      <div class="section-head"><h2>الميزانية</h2><button class="link" data-act="go-budget">تعديل ←</button></div>
      ${budgetPreviewHTML(key)}
    </div>
    ${recentTxHTML(key)}
    <div class="footer-note">بياناتك محفوظة على جهازك بس · ${monthLabel(key)}</div>
  </main>`;
}

/* ============================ العمليات ============================ */
function filteredTxns() {
  const q = txnFilter.q.trim().toLowerCase();
  return state.tx.filter(t => {
    if (!txnFilter.all && monthOf(t.date) !== txnFilter.month) return false;
    if (txnFilter.type !== 'all' && t.type !== txnFilter.type) return false;
    if (txnFilter.cat !== 'all' && t.cat !== txnFilter.cat) return false;
    if (q) {
      const c = catOf(t);
      const hay = (t.note || '') + ' ' + c.name + ' ' + num(t.amount);
      if (!hay.toLowerCase().includes(q)) return false;
    }
    return true;
  }).sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt || 0) - (a.createdAt || 0));
}

function renderTxns() {
  const list = filteredTxns();
  const inc = list.filter(t => t.type === 'income').reduce((a, t) => a + t.amount, 0);
  const exp = list.filter(t => t.type === 'expense').reduce((a, t) => a + t.amount, 0);
  const groups = {};
  for (const t of list) (groups[t.date] = groups[t.date] || []).push(t);
  const days = Object.keys(groups).sort((a, b) => b.localeCompare(a));
  const usedCats = new Set(list.map(t => t.cat));
  return `<main class="page">
    <div class="section-head" style="margin-top:6px">
      <h2 style="font-size:19px">العمليات</h2>
      <div class="row" style="gap:4px">
        <button class="icon-btn" style="background:var(--card);color:var(--ink);border-color:var(--line)" data-act="prev-month" aria-label="الشهر السابق"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
        <span class="small" style="font-weight:700;min-width:96px;text-align:center">${txnFilter.all ? 'كل الشهور' : monthLabel(txnFilter.month)}</span>
        <button class="icon-btn" style="background:var(--card);color:var(--ink);border-color:var(--line)" data-act="next-month" aria-label="الشهر التالي" ${txnFilter.all || txnFilter.month >= monthKey() ? 'disabled' : ''}><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
      </div>
    </div>
    <div class="search">
      <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
      <input id="txSearch" type="search" placeholder="دوّر على عملية أو مبلغ…" value="${esc(txnFilter.q)}" aria-label="بحث في العمليات">
    </div>
    <div class="chips" role="group" aria-label="فلترة النوع">
      ${[['all','الكل'],['expense','مصروف'],['income','دخل']].map(([v, n]) =>
        `<button class="chip" data-act="filter-type" data-v="${v}" aria-pressed="${txnFilter.type === v}">${n}</button>`).join('')}
      ${txnFilter.cat !== 'all' ? `<button class="chip" data-act="filter-cat" data-v="all" aria-pressed="true">${esc((CAT[txnFilter.cat] || {}).name || '')} ✕</button>` : ''}
      <button class="chip" data-act="toggle-scope" aria-pressed="${txnFilter.all}">كل الشهور</button>
    </div>
    <div class="stat-grid" style="margin-bottom:14px">
      <div class="stat"><div class="k">مصروف الفترة</div><div class="v tone-bad">${num(exp)}</div><div class="d">${list.filter(t => t.type === 'expense').length} عملية</div></div>
      <div class="stat"><div class="k">دخل الفترة</div><div class="v tone-good">${num(inc)}</div><div class="d">${list.filter(t => t.type === 'income').length} عملية</div></div>
    </div>
    ${days.length ? days.map(d => `
      <div class="tx-day">
        <div class="tx-day-head"><span>${dayLabel(d)}</span><span class="tnum">${num(groups[d].filter(t => t.type === 'expense').reduce((a, t) => a + t.amount, 0))} ج.م</span></div>
        <div class="tx-list">${groups[d].map(txRowHTML).join('')}</div>
      </div>`).join('') : `<div class="card"><div class="empty">
        <div class="art">${ic('search','xl')}</div><h3>مفيش عمليات هنا</h3>
        <p>${txnFilter.q ? 'جرّب كلمة تانية في البحث.' : 'ابدأ بتسجيل أول عملية في ' + monthLabel(txnFilter.month) + '.'}</p>
        <button class="btn" data-act="add">${ic('plus')} إضافة عملية</button>
      </div></div>`}
    ${usedCats.size ? `<div class="footer-note">إجمالي العمليات المعروضة: ${list.length}</div>` : ''}
  </main>`;
}

/* ============================ إضافة / تعديل عملية ============================ */
let sheetForm = null;
let lastDeleted = null;

function defaultDateForMonth() {
  const cur = monthKey();
  if (month === cur) return todayStr();
  const day = Math.min(new Date().getDate(), daysInMonth(month));
  return month + '-' + String(day).padStart(2, '0');
}

function openTxSheet(tx, presetDate) {
  const editing = !!tx;
  const type = tx ? tx.type : 'expense';
  sheetForm = {
    editing,
    id: tx ? tx.id : null,
    type,
    cat: tx ? tx.cat : 'food',
    date: tx ? tx.date : (presetDate || defaultDateForMonth()),
    amount: tx ? String(tx.amount) : '',
    note: tx ? (tx.note || '') : '',
    method: tx ? (tx.method || 'cash') : 'cash'
  };
  renderTxSheet();
}

function lastTx() {
  const list = state.tx.slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  return list[0] || null;
}

function renderTxSheet() {
  const f = sheetForm;
  const cats = f.type === 'income' ? INCOME_CATS : EXPENSE_CATS;
  openSheet(`
    ${sheetHeader(f.editing ? 'تعديل العملية' : 'عملية جديدة', f.editing ? '' : 'سجّل مصروف أو دخل في ثواني')}
    ${!f.editing && lastTx() ? `<button class="repeat-chip" data-act="repeat-last">
      <span class="rc-ic">${ic('receipt')}</span>
      <span class="rc-txt">كرر آخر عملية: ${esc(lastTx().note || catOf(lastTx()).name)}</span>
      <span class="rc-amt tnum">${num(lastTx().amount)} ج.م</span>
    </button>` : ''}
    <div class="seg" role="group" aria-label="نوع العملية">
      <button class="exp" data-act="set-type" data-v="expense" aria-pressed="${f.type === 'expense'}">مصروف</button>
      <button class="inc" data-act="set-type" data-v="income" aria-pressed="${f.type === 'income'}">دخل</button>
    </div>
    <div class="amount-field">
      <input id="fAmount" data-autofocus type="text" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(f.amount)}" aria-label="المبلغ بالجنيه">
      <span class="cur">ج.م</span>
    </div>
    <div class="hint" id="amtHint" hidden></div>
    <div class="quick-amts" aria-label="مبالغ سريعة">
      ${[25, 50, 100, 200, 500].map(v => `<button data-act="quick-amt" data-v="${v}">${v}</button>`).join('')}
    </div>
    <div class="field">
      <label>البند</label>
      <div class="cat-grid">
        ${cats.map(c => `<button class="cat-btn" data-act="set-cat" data-v="${c.id}" aria-pressed="${f.cat === c.id}">
          <span class="em">${ic(c.icon)}</span><span class="nm">${esc(c.name)}</span></button>`).join('')}
      </div>
    </div>
    <div class="row-2">
      <div class="field">
        <label for="fDate">التاريخ</label>
        <input id="fDate" class="input" type="date" value="${f.date}" max="${todayStr()}">
      </div>
      <div class="field">
        <label for="fMethod">طريقة الدفع</label>
        <select id="fMethod" class="input">
          ${METHODS.map(m => `<option value="${m.id}" ${f.method === m.id ? 'selected' : ''}>${m.name}</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="field">
      <label for="fNote">ملاحظة (اختياري)</label>
      <input id="fNote" class="input" type="text" maxlength="60" placeholder="مثال: غدا مع الشغل" value="${esc(f.note)}">
    </div>
    <div class="sheet-actions">
      ${f.editing ? `<button class="btn danger" data-act="delete-tx">حذف</button>` : ''}
      <button class="btn" data-act="save-tx">${f.editing ? 'حفظ التعديل' : 'حفظ العملية'}</button>
    </div>
    <div class="tiny muted" style="text-align:center;margin-top:10px">الحفظ شغال بدون إنترنت</div>
  `);
  const amt = $('#fAmount');
  if (amt) {
    amt.addEventListener('input', () => {
      let v = amt.value.replace(/[^\d.+\-*/×xX÷ ]/g, '');
      if (!/[+\-*/×xX÷]/.test(v)) {
        const parts = v.split('.');
        if (parts.length > 2) v = parts[0] + '.' + parts.slice(1).join('');
        if (parts[1] && parts[1].length > 2) v = parts[0] + '.' + parts[1].slice(0, 2);
      }
      if (amt.value !== v) amt.value = v;
      sheetForm.amount = v;
      const hint = $('#amtHint');
      if (hint) {
        const calc = /[+\-*/×xX÷]/.test(v) ? evalAmount(v) : NaN;
        hint.textContent = isFinite(calc) && calc > 0 ? '= ' + num(Math.round(calc * 100) / 100) + ' ج.م' : '';
        hint.hidden = !hint.textContent;
      }
    });
    amt.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); saveTxFromSheet(); } });
  }
  const dt = $('#fDate');
  if (dt) dt.addEventListener('change', () => { sheetForm.date = dt.value || todayStr(); });
}

function syncSheetFields() {
  const f = sheetForm;
  if (!f) return;
  const amt = $('#fAmount'); if (amt) f.amount = amt.value;
  const dt = $('#fDate'); if (dt) f.date = dt.value || f.date;
  const nt = $('#fNote'); if (nt) f.note = nt.value;
  const mt = $('#fMethod'); if (mt) f.method = mt.value;
}

function evalAmount(raw) {
  const map = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' };
  let str = String(raw == null ? '' : raw)
    .replace(/[٠-٩]/g, (d) => map[d] || d)
    .replace(/,/g, '.')
    .replace(/[×xX]/g, '*')
    .replace(/÷/g, '/');
  if (!str.trim()) return NaN;
  if (!/^[0-9.+\-*/() ]+$/.test(str)) return NaN;
  try {
    const v = Function('"use strict";return (' + str + ')')();
    return typeof v === 'number' && isFinite(v) ? v : NaN;
  } catch (e) { return NaN; }
}

function saveTxFromSheet() {
  syncSheetFields();
  const f = sheetForm;
  let amount = round2(evalAmount(f.amount));
  if (!isFinite(amount)) amount = round2(parseFloat(String(f.amount).replace(',', '.')));
  if (!amount || amount <= 0) { toast('اكتب مبلغ صحيح أكبر من صفر'); const a = $('#fAmount'); if (a) a.focus(); return; }
  if (amount > 100000000) { toast('المبلغ كبير جدًا'); return; }
  if (!f.date || !/^\d{4}-\d{2}-\d{2}$/.test(f.date)) { toast('اختار تاريخ صحيح'); return; }
  if (f.date > todayStr()) { toast('مينفعش تسجل عملية في المستقبل'); return; }
  if (f.editing) {
    const t = state.tx.find(x => x.id === f.id);
    if (!t) { toast('العملية مش موجودة'); closeSheet(); return; }
    Object.assign(t, { type: f.type, amount, cat: f.cat, date: f.date, note: f.note.trim(), method: f.method, updatedAt: Date.now() });
    toast('تم تعديل العملية');
  } else {
    state.tx.push({ id: uid(), type: f.type, amount, cat: f.cat, date: f.date, note: f.note.trim(), method: f.method, createdAt: Date.now() });
    toast(f.type === 'income' ? 'تم تسجيل الدخل' : 'تم تسجيل المصروف');
    // أول عملية: لو مفيش دخل متسجل، اقترح تحديده
  }
  vibrate();
  save();
  closeSheet();
  txnFilter.month = monthOf(f.date);
  render();
}

function deleteTx(id) {
  const idx = state.tx.findIndex(x => x.id === id);
  if (idx < 0) return;
  const removed = state.tx[idx];
  state.tx.splice(idx, 1);
  lastDeleted = { tx: removed, idx };
  save(); closeSheet(); render();
  toastAction('تم حذف ' + money(removed.amount) + ' من ' + catOf(removed).name, 'تراجع', undoDelete);
}
function undoDelete() {
  if (!lastDeleted) return;
  const at = Math.min(lastDeleted.idx, state.tx.length);
  state.tx.splice(at, 0, lastDeleted.tx);
  lastDeleted = null;
  save(); render(); toast('تم الرجوع عن الحذف');
}

/* ============================ الميزانية ============================ */
const DEFAULT_WEIGHTS = { rent: 25, food: 22, transport: 10, bills: 10, debts: 8, health: 6, education: 5, fun: 5, clothes: 4, shopping: 3, family: 2, other: 0 };

function suggestBudgets() {
  const inc = monthIncome(month);
  const base = inc > 0 ? inc * 0.9 : 0;
  const hist = {};
  let histMonths = 0;
  for (let i = 1; i <= 3; i++) {
    const k = addMonths(month, -i);
    const byCat = spendByCat(k);
    const total = Object.values(byCat).reduce((a, b) => a + b, 0);
    if (total > 0) {
      histMonths++;
      for (const [id, v] of Object.entries(byCat)) hist[id] = (hist[id] || 0) + v;
    }
  }
  const out = {};
  if (histMonths > 0) {
    const histTotal = Object.values(hist).reduce((a, b) => a + b, 0);
    const target = base > 0 ? base : histTotal;
    for (const [id, v] of Object.entries(hist)) {
      if (!CAT[id]) continue;
      const val = Math.round((v / histTotal) * target / 50) * 50;
      if (val >= 50) out[id] = val;
    }
  } else if (base > 0) {
    for (const [id, w] of Object.entries(DEFAULT_WEIGHTS)) {
      const val = Math.round((base * w / 100) / 50) * 50;
      if (val >= 50) out[id] = val;
    }
  }
  return out;
}

function renderBudget() {
  const byCat = spendByCat(month);
  const total = budgetTotal();
  const inc = monthIncome(month);
  const spentAll = Object.values(byCat).reduce((a, b) => a + b, 0);
  const usedPct = total > 0 ? clamp((spentAll / total) * 100, 0, 100) : 0;
  const cats = EXPENSE_CATS.filter(c => state.budgets[c.id] > 0 || (byCat[c.id] || 0) > 0);
  const goals = state.goals;
  return `<main class="page">
    <div class="section-head" style="margin-top:6px"><h2 style="font-size:19px">الميزانية</h2>
      <span class="small muted">${monthLabel(month)}</span></div>
    <div class="card pad budget-total">
      <div class="top"><span class="small muted">المخصص للصرف</span><b>${money(total)}</b></div>
      <div class="progress"><i class="${usedPct >= 100 ? 'over' : (usedPct >= 85 ? 'warn' : '')}" style="width:${usedPct}%"></i></div>
      <div class="row" style="justify-content:space-between;margin-top:8px">
        <span class="tiny muted">صرفت ${money(spentAll)} من ${money(total)}</span>
        <span class="tiny ${spentAll > total ? 'tone-bad' : 'tone-good'}">${spentAll > total ? 'تجاوزت بـ ' + money(spentAll - total) : 'فاضل ' + money(total - spentAll)}</span>
      </div>
      ${inc > 0 ? `<div class="tiny muted" style="margin-top:8px">${total > inc ? 'تنبيه: الميزانية أكبر من دخلك بـ ' + money(total - inc) : 'من دخل شهري ' + money(inc) + ' — غير المخصص ' + money(inc - total)}</div>` : ''}
    </div>
    <div class="row" style="gap:8px;margin-bottom:14px">
      <button class="btn soft grow" data-act="smart-budget">${ic('sparkles')} توزيع تلقائي</button>
      <button class="btn ghost grow" data-act="edit-budget">${ic('edit')} تعديل يدوي</button>
    </div>
    <div class="section">
      <div class="section-head"><h2>حدود البنود</h2><span class="tiny muted">${cats.filter(c => state.budgets[c.id] > 0).length} بند بحد</span></div>
      <div class="card pad">
        ${cats.length ? cats.map(c => {
          const limit = state.budgets[c.id] || 0;
          const spent = byCat[c.id] || 0;
          const p = limit > 0 ? clamp((spent / limit) * 100, 0, 100) : 0;
          const over = limit > 0 && spent > limit;
          return `<div class="cat-row">
            <span class="avatar" style="background:${c.color}1A">${ic(c.icon)}</span>
            <div class="body">
              <div class="l1"><span>${esc(c.name)}</span><span>${limit > 0 ? num(spent) + ' من ' + num(limit) : num(spent) + ' بدون حد'}</span></div>
              ${limit > 0 ? `<div class="progress"><i class="${over ? 'over' : (p >= 85 ? 'warn' : '')}" style="width:${p}%"></i></div>
              <div class="l2"><span class="${over ? 'tone-bad' : ''}">${over ? 'تجاوزت ' + money(spent - limit) : 'فاضل ' + money(limit - spent)}</span><span>${pct(p)}</span></div>`
              : `<div class="l2"><span>حدد ميزانية للبند ده</span><button class="link tiny" style="font-weight:700;color:var(--brand)" data-act="set-limit" data-cat="${c.id}">تحديد</button></div>`}
            </div>
          </div>`;
        }).join('') : `<div class="empty"><div class="art">${ic('target','xl')}</div><h3>مفيش حدود لسه</h3><p>حدد حد شهري لكل بند، أو استخدم التوزيع التلقائي.</p><button class="btn" data-act="smart-budget">${ic('sparkles')} توزيع تلقائي</button></div>`}
      </div>
    </div>
    <div class="section">
      <div class="section-head"><h2>أهدافي</h2><button class="link" data-act="add-goal">${ic('plus')} هدف جديد</button></div>
      <div class="card pad">
        ${goals.length ? goals.map(g => {
          const p = g.target > 0 ? clamp((g.saved / g.target) * 100, 0, 100) : 0;
          return `<div class="goal">
            <div class="top"><b>${esc(g.title)}</b><span>${num(g.saved)} من ${num(g.target)}</span></div>
            <div class="progress"><i style="width:${p}%;background:${p >= 100 ? 'var(--ok)' : 'var(--brand)'}"></i></div>
            <div class="row" style="justify-content:space-between;margin-top:7px">
              <span class="tiny muted">${p >= 100 ? 'وصلت للهدف!' : pct(p) + ' مكتمل · فاضل ' + money(Math.max(g.target - g.saved, 0))}</span>
              <span class="row" style="gap:6px">
                ${p < 100 ? `<button class="btn sm soft" data-act="add-to-goal" data-id="${g.id}">أضف مبلغ</button>` : ''}
                <button class="btn sm danger" data-act="del-goal" data-id="${g.id}" aria-label="حذف الهدف">حذف</button>
              </span>
            </div>
          </div>`;
        }).join('') : `<div class="empty" style="padding:12px 6px"><div class="art">${ic('bank','xl')}</div><h3>حدد هدف ادخار</h3><p>موبايل جديد، رحلة، أو شبكة طوارئ — وتابع تقدمك.</p><button class="btn soft" data-act="add-goal">${ic('plus')} هدف جديد</button></div>`}
      </div>
    </div>
    <div class="section">
      <div class="section-head"><h2>مصاريف ثابتة</h2><button class="link" data-act="add-fixed">${ic('plus')} إضافة</button></div>
      <div class="card pad">
        ${state.fixed.length ? state.fixed.map(fx => {
          const done = state.tx.some(t => t.fixedId === fx.id && monthOf(t.date) === month);
          return `<div class="cat-row">
            <span class="avatar" style="background:${(CAT[fx.cat] || CAT.other).color}1A">${ic((CAT[fx.cat] || CAT.other).icon)}</span>
            <div class="body">
              <div class="l1"><span>${esc(fx.title)}</span><span>${money(fx.amount)}</span></div>
              <div class="l2"><span>${(CAT[fx.cat] || CAT.other).name} · شهريًا</span>
                ${done ? `<span class="tone-good">✓ مسجّلة الشهر ده</span>` : `<button class="link tiny" style="font-weight:700;color:var(--brand)" data-act="record-fixed" data-id="${fx.id}">سجّلها</button>`}
              </div>
            </div>
            <button class="btn sm danger" data-act="del-fixed" data-id="${fx.id}" aria-label="حذف">✕</button>
          </div>`;
        }).join('') : `<div class="empty" style="padding:12px 6px"><div class="art">${ic('calendar','xl')}</div><h3>سجّل مصاريفك الثابتة مرة واحدة</h3><p>الإيجار، الإنترنت، الاشتراكات… وسجّلها كل شهر بضغطة.</p><button class="btn soft" data-act="add-fixed">${ic('plus')} إضافة مصروف ثابت</button></div>`}
      </div>
    </div>
    <div class="footer-note">الميزانية بتتكرر كل شهر تلقائيًا</div>
  </main>`;
}

function openLimitSheet(catId) {
  const c = CAT[catId];
  const cur = state.budgets[catId] || 0;
  const inc = monthIncome(month);
  const presets = inc > 0 ? [10, 15, 20, 25, 30].map(p => Math.round(inc * p / 100 / 50) * 50) : [500, 1000, 1500, 2000, 3000];
  openSheet(`${sheetHeader('حد ' + c.name, 'أقصى مبلغ تحب تصرفه في البند ده شهريًا')}
    <div class="amount-field"><input id="limitAmount" data-autofocus type="text" inputmode="decimal" value="${cur || ''}" placeholder="0" aria-label="حد الميزانية"><span class="cur">ج.م</span></div>
    <div class="quick-amts">${presets.filter((v, i, a) => a.indexOf(v) === i).map(v => `<button data-act="quick-limit" data-v="${v}">${num(v)}</button>`).join('')}</div>
    <div class="sheet-actions">
      ${cur ? `<button class="btn danger" data-act="clear-limit" data-cat="${catId}">إزالة</button>` : ''}
      <button class="btn" data-act="save-limit" data-cat="${catId}">حفظ</button>
    </div>`);
}

function openSmartBudget() {
  const s = suggestBudgets();
  const total = Object.values(s).reduce((a, b) => a + b, 0);
  const inc = monthIncome(month);
  if (!total) {
    openSheet(`${sheetHeader('توزيع تلقائي')}<div class="empty"><div class="art">${ic('calc','xl')}</div><h3>محتاج بيانات الأول</h3><p>حدّد دخلك الشهر ده أو سجّل مصاريف شهرين، وبعدها أقدر أقترح توزيع مناسب.</p><button class="btn" data-act="edit-income">حدّد الدخل</button></div>`);
    return;
  }
  openSheet(`${sheetHeader('توزيع مقترح', inc > 0 ? 'مبني على دخلك ومصاريفك السابقة' : 'مبني على مصاريفك السابقة')}
    <div class="card pad" style="margin-bottom:14px">
      ${Object.entries(s).sort((a, b) => b[1] - a[1]).map(([id, v]) => {
        const c = CAT[id]; if (!c) return '';
        return `<div class="row" style="justify-content:space-between;padding:7px 0;border-bottom:1px solid var(--line)">
          <span class="row" style="gap:8px"><span>${ic(c.icon)}</span><span class="small">${esc(c.name)}</span></span>
          <b class="small tnum">${money(v)}</b></div>`;
      }).join('')}
      <div class="row" style="justify-content:space-between;padding-top:10px"><b class="small">الإجمالي</b><b class="tnum">${money(total)}</b></div>
    </div>
    <div class="sheet-actions">
      <button class="btn ghost" data-act="close-sheet">إلغاء</button>
      <button class="btn" data-act="apply-smart">طبّق التوزيع</button>
    </div>
    <div class="tiny muted" style="text-align:center;margin-top:10px">هيستبدل الحدود الحالية</div>`);
}

function openGoalSheet() {
  openSheet(`${sheetHeader('هدف جديد', 'ادخار لموبايل، رحلة، أو طوارئ')}
    <div class="field"><label for="gTitle">اسم الهدف</label><input id="gTitle" data-autofocus class="input" maxlength="40" placeholder="مثال: موبايل جديد"></div>
    <div class="field"><label for="gTarget">المبلغ المطلوب</label><input id="gTarget" class="input" type="text" inputmode="decimal" placeholder="0"></div>
    <div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">إلغاء</button><button class="btn" data-act="save-goal">حفظ الهدف</button></div>`);
}

function openAddToGoal(id) {
  const g = state.goals.find(x => x.id === id);
  if (!g) return;
  openSheet(`${sheetHeader('أضف للهدف', g.title)}
    <div class="amount-field"><input id="goalAmt" data-autofocus type="text" inputmode="decimal" placeholder="0" aria-label="المبلغ"><span class="cur">ج.م</span></div>
    <div class="quick-amts">${[100, 250, 500, 1000].map(v => `<button data-act="quick-goal" data-v="${v}">${v}</button>`).join('')}</div>
    <div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">إلغاء</button><button class="btn" data-act="save-goal-amt" data-id="${id}">إضافة</button></div>`);
}

function openFixedSheet(preset) {
  const pre = preset || {};
  openSheet(`${sheetHeader('مصروف ثابت', 'هيتسجل كل شهر بضغطة')}
    <div class="field"><label for="fxTitle">الاسم</label><input id="fxTitle" data-autofocus class="input" maxlength="40" placeholder="مثال: الإنترنت" value="${esc(pre.title || '')}"></div>
    <div class="field"><label for="fxAmount">المبلغ الشهري</label><input id="fxAmount" class="input" type="text" inputmode="decimal" placeholder="0" value="${pre.amount ? esc(String(pre.amount)) : ''}"></div>
    <div class="field"><label for="fxCat">البند</label><select id="fxCat" class="input">${EXPENSE_CATS.map(c => `<option value="${c.id}" ${c.id === (pre.cat || 'bills') ? 'selected' : ''}>${ic(c.icon)} ${c.name}</option>`).join('')}</select></div>
    <div class="field"><label for="fxDay">يوم الاستحقاق في الشهر</label><input id="fxDay" class="input" type="number" inputmode="numeric" min="1" max="28" value="1"><div class="hint">هنفكرك تسجّله من أول اليوم ده كل شهر.</div></div>
    <div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">إلغاء</button><button class="btn" data-act="save-fixed">حفظ</button></div>`);
}

/* ============================ التقارير ============================ */
function projectedExpense(key) {
  const t = totals(key);
  const dim = daysInMonth(key);
  if (key === monthKey()) {
    const elapsed = Math.max(daysElapsed(key), 1);
    const avg = t.exp / elapsed;
    return { value: Math.round(avg * dim), avg, elapsed, dim, actual: t.exp, isNow: true };
  }
  return { value: t.exp, avg: t.exp / dim, elapsed: dim, dim, actual: t.exp, isNow: false };
}

function monthSeries(n) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const k = addMonths(month, -i);
    out.push({ key: k, ...totals(k) });
  }
  return out;
}

function cumulativeSVG(key) {
  const dim = daysInMonth(key);
  const prevKey = addMonths(key, -1);
  const prevDim = daysInMonth(prevKey);
  function series(k, days) {
    const byDay = new Array(days + 1).fill(0);
    for (const t of state.tx) {
      if (t.type !== 'expense' || monthOf(t.date) !== k) continue;
      const d = parseDate(t.date).getDate();
      byDay[d] += Number(t.amount) || 0;
    }
    let acc = 0; const pts = [];
    for (let d = 1; d <= days; d++) { acc += byDay[d]; pts.push({ d, v: acc }); }
    return { pts, total: acc };
  }
  const cur = series(key, dim);
  const prev = series(prevKey, prevDim);
  const maxV = Math.max(cur.total, prev.total, 1);
  const W = 320, H = 118, padX = 6, padT = 12, padB = 20;
  const x = (d, days) => padX + ((d - 1) / Math.max(days - 1, 1)) * (W - padX * 2);
  const y = (v) => padT + (1 - v / maxV) * (H - padT - padB);
  const line = (o, days) => o.pts.map(p => `${x(p.d, days).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
  const area = `${x(1, dim)},${y(0)} ` + line(cur, dim) + ` ${x(dim, dim)},${y(0)}`;
  return `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="تراكم المصروف مقارنة بالشهر الماضي">
    <defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="var(--brand-2)" stop-opacity=".30"/>
      <stop offset="100%" stop-color="var(--brand-2)" stop-opacity="0"/>
    </linearGradient></defs>
    <polygon points="${area}" fill="url(#cg)"/>
    ${prev.total ? `<polyline points="${line(prev, prevDim)}" fill="none" stroke="var(--muted)" stroke-width="1.8" stroke-dasharray="5 4" opacity=".65"/>` : ''}
    <polyline points="${line(cur, dim)}" fill="none" stroke="var(--brand)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
    <text x="${padX}" y="${H - 5}" font-size="9" fill="var(--muted)">1</text>
    <text x="${x(Math.ceil(dim / 2), dim)}" y="${H - 5}" text-anchor="middle" font-size="9" fill="var(--muted)">${Math.ceil(dim / 2)}</text>
    <text x="${W - padX}" y="${H - 5}" text-anchor="end" font-size="9" fill="var(--muted)">${dim}</text>
    <text x="${W - padX}" y="${y(cur.total) - 6}" text-anchor="end" font-size="9.5" font-weight="700" fill="var(--brand)">${shortMoney(cur.total)}</text>
  </svg>`;
}

function renderReports() {
  const t = totals(month);
  const inc = monthIncome(month) || t.inc;
  const elapsed = Math.max(daysElapsed(month), 1);
  const avgDay = t.exp / elapsed;
  const series = monthSeries(6);
  const max = Math.max(...series.map(s => s.exp), 1);
  const byCat = spendByCat(month);
  const prevByCat = spendByCat(addMonths(month, -1));
  const rows = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  const totalExp = rows.reduce((a, [, v]) => a + v, 0);
  const saved = inc - t.exp;
  return `<main class="page">
    <div class="section-head" style="margin-top:6px"><h2 style="font-size:19px">التقارير</h2>
      <div class="row" style="gap:4px">
        <button class="icon-btn" style="background:var(--card);color:var(--ink);border-color:var(--line)" data-act="prev-month" aria-label="الشهر السابق"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
        <span class="small" style="font-weight:700;min-width:96px;text-align:center">${monthLabel(month)}</span>
        <button class="icon-btn" style="background:var(--card);color:var(--ink);border-color:var(--line)" data-act="next-month" aria-label="الشهر التالي" ${month >= monthKey() ? 'disabled' : ''}><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
      </div>
    </div>
    <div class="stat-grid" style="margin-bottom:14px">
      <div class="stat"><div class="k">الدخل</div><div class="v tone-good">${num(inc)}</div><div class="d">${monthLabel(month)}</div></div>
      <div class="stat"><div class="k">المصروف</div><div class="v tone-bad">${num(t.exp)}</div><div class="d">${rows.length} بند</div></div>
      <div class="stat"><div class="k">${saved >= 0 ? 'الادخار' : 'العجز'}</div><div class="v ${saved >= 0 ? 'tone-good' : 'tone-bad'}">${num(Math.abs(saved))}</div><div class="d">${inc > 0 ? pct((saved / inc) * 100) + ' من الدخل' : 'حدّد دخلك'}</div></div>
      <div class="stat"><div class="k">متوسط اليوم</div><div class="v">${num(Math.round(avgDay))}</div><div class="d">${elapsed} يوم</div></div>
    </div>
    ${(() => {
      const p = projectedExpense(month);
      const vsIncome = inc > 0 ? (p.value / inc) * 100 : null;
      const over = vsIncome !== null && vsIncome > 100;
      return `<div class="section">
      <div class="section-head"><h2>متوقع نهاية الشهر</h2><span class="tiny muted">${p.isNow ? 'بناءً على ' + p.elapsed + ' يوم' : 'الشهر خلص'}</span></div>
      <div class="card pad proj">
        <div class="row" style="align-items:flex-end;gap:10px">
          <div class="grow">
            <div class="tiny muted">لو مشيت بنفس المعدل (${num(Math.round(p.avg))} ج.م/يوم)</div>
            <div class="proj-v ${over ? 'tone-bad' : ''}">${num(p.value)} <span>ج.م</span></div>
          </div>
          ${vsIncome !== null ? `<div class="proj-badge ${over ? 'bad' : 'good'}">${over ? 'فوق الدخل ' : 'من الدخل '}${pct(vsIncome)}</div>` : ''}
        </div>
        ${vsIncome !== null ? `<div class="progress" style="height:8px;margin-top:10px"><i style="width:${clamp(vsIncome, 3, 100)}%;background:${over ? 'var(--danger)' : 'var(--brand)'}"></i></div>
        <div class="tiny muted" style="margin-top:6px">${over
          ? 'بالمعدل ده هتتعدى دخلك بـ ' + money(Math.round(p.value - inc)) + ' قبل نهاية الشهر.'
          : 'باقي ' + money(Math.max(Math.round(inc - p.value), 0)) + ' من دخلك لو صرفت بنفس المعدل.'}</div>` : ''}
      </div>
    </div>`;
    })()}
    <div class="section">
      <div class="section-head"><h2>آخر 6 شهور</h2><span class="tiny muted">مصروف / دخل</span></div>
      <div class="card pad">
        <div class="bars">
          ${series.map(s => {
            const hpx = Math.max(Math.round((s.exp / max) * 96), s.exp ? 4 : 0);
            return `
            <div class="col ${s.key === month ? 'cur' : ''}">
              <span class="vv">${s.exp ? shortMoney(s.exp) : ''}</span>
              <div class="b" style="height:${hpx}px" title="${monthLabel(s.key)}: ${money(s.exp)}"></div>
              <span class="lb">${monthLabelShort(s.key)}</span>
            </div>`;
          }).join('')}
        </div>
        <div class="row" style="justify-content:center;gap:14px;margin-top:10px">
          <span class="tiny muted row" style="gap:5px"><i style="width:9px;height:9px;border-radius:3px;background:var(--brand);display:inline-block"></i> مصروف</span>
          <span class="tiny muted row" style="gap:5px"><i style="width:9px;height:9px;border-radius:3px;background:var(--brand-soft);display:inline-block"></i> شهور سابقة</span>
        </div>
      </div>
    </div>
    <div class="section">
      <div class="section-head"><h2>مسار الصرف</h2><span class="tiny muted">تراكمي خلال الشهر</span></div>
      <div class="card pad">${cumulativeSVG(month)}
        <div class="row" style="justify-content:center;gap:16px;margin-top:4px">
          <span class="tiny muted row" style="gap:5px"><i style="width:12px;height:3px;border-radius:2px;background:var(--brand);display:inline-block"></i> ${monthLabel(month)}</span>
          <span class="tiny muted row" style="gap:5px"><i style="width:12px;height:3px;border-radius:2px;background:var(--muted);opacity:.6;display:inline-block"></i> ${monthLabel(addMonths(month, -1))}</span>
        </div>
      </div>
    </div>
    <div class="section">
      <div class="section-head"><h2>تقويم الصرف</h2><span class="tiny muted">اضغط أي يوم</span></div>
      <div class="card pad">${heatmapHTML(month)}</div>
    </div>
    <div class="section">
      <div class="section-head"><h2>تفصيل البنود</h2><span class="tiny muted">${num(totalExp)} ج.م</span></div>
      <div class="card pad">
        ${rows.length ? rows.map(([id, v]) => {
          const c = CAT[id] || CAT.other;
          const cnt = state.tx.filter(x => x.type === 'expense' && monthOf(x.date) === month && x.cat === id).length;
          const prevV = prevByCat[id] || 0;
          const delta = prevV > 0 ? ((v - prevV) / prevV) * 100 : null;
          const deltaHTML = delta === null
            ? '<span class="tiny muted">أول شهر</span>'
            : `<span class="tiny ${Math.abs(delta) < 3 ? 'muted' : (delta > 0 ? 'tone-bad' : 'tone-good')}">${delta > 0 ? '▲' : '▼'} ${pct(Math.abs(delta))} عن الشهر الماضي</span>`;
          return `<button class="cat-row cat-row-btn" data-act="cat-drill" data-cat="${id}">
            <span class="avatar" style="background:${c.color}1A">${ic(c.icon)}</span>
            <div class="body">
              <div class="l1"><span>${esc(c.name)}</span><span>${num(v)} ج.م</span></div>
              <div class="progress" style="height:6px"><i style="width:${clamp((v / totalExp) * 100, 2, 100)}%;background:${c.color}"></i></div>
              <div class="l2"><span>${cnt} عملية · ${deltaHTML}</span><span>${pct((v / totalExp) * 100)}</span></div>
            </div>
          </button>`;
        }).join('') : `<div class="empty" style="padding:14px 6px"><div class="art">${ic('chart','xl')}</div><h3>مفيش بيانات للشهر ده</h3><p>اختار شهر تاني أو سجّل عمليات جديدة.</p></div>`}
      </div>
    </div>
    <div class="section">
      <div class="section-head"><h2>تصدير ونسخ احتياطي</h2></div>
      <div class="card pad">
        <button class="setting" data-act="export-csv"><span class="ic">${ic('file')}</span><span class="tx"><span class="t1">تصدير Excel / CSV</span><span class="t2">كل العمليات — يفتح في Excel وGoogle Sheets</span></span><span class="arrow">←</span></button>
        <button class="setting" data-act="export-json"><span class="ic">${ic('save')}</span><span class="tx"><span class="t1">نسخة احتياطية كاملة</span><span class="t2">ملف JSON بكل بياناتك وميزانيتك</span></span><span class="arrow">←</span></button>
        <button class="setting" data-act="import-csv"><span class="ic">${ic('download')}</span><span class="tx"><span class="t1">استيراد كشف حساب (CSV)</span><span class="t2">من البنك أو المحفظة — بربط الأعمدة ومعاينة قبل الحفظ</span></span><span class="arrow">←</span></button>
        <button class="setting" data-act="print-report"><span class="ic">${ic('file')}</span><span class="tx"><span class="t1">طباعة التقرير / PDF</span><span class="t2">نسخة نظيفة من تقرير الشهر للطباعة أو الحفظ</span></span><span class="arrow">←</span></button>
        <button class="setting" data-act="import-json"><span class="ic">${ic('download')}</span><span class="tx"><span class="t1">استرجاع نسخة احتياطية</span><span class="t2">استورد ملف JSON سبق صدّرته</span></span><span class="arrow">←</span></button>
        <button class="setting" data-act="share-summary"><span class="ic">${ic('chart')}</span><span class="tx"><span class="t1">شارك ملخص الشهر</span><span class="t2">نص مختصر بالدخل والمصروف وأكبر بند</span></span><span class="arrow">←</span></button>
        <button class="setting" data-act="share-image"><span class="ic">${ic('share')}</span><span class="tx"><span class="t1">شارك صورة الملخص</span><span class="t2">صورة جاهزة للواتساب فيها أرقام الشهر وأكبر البنود</span></span><span class="arrow">←</span></button>
        <button class="setting" data-act="share-app"><span class="ic">${ic('share')}</span><span class="tx"><span class="t1">شارك التطبيق</span><span class="t2">ابعت اللينك لأصحابك</span></span><span class="arrow">←</span></button>
      </div>
    </div>
    <div class="footer-note">${state.tx.length} عملية محفوظة على جهازك</div>
  </main>`;
}

/* ============================ التصدير والاستيراد ============================ */
function download(filename, content, type) {
  const blob = new Blob([content], { type: type || 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1500);
}
function exportCSV() {
  const head = ['التاريخ', 'النوع', 'البند', 'المبلغ', 'طريقة الدفع', 'ملاحظة'];
  const rows = state.tx.slice().sort((a, b) => a.date.localeCompare(b.date)).map(t => [
    t.date,
    t.type === 'income' ? 'دخل' : 'مصروف',
    catOf(t).name,
    String(t.amount),
    METHOD[t.method] ? METHOD[t.method].name : '',
    (t.note || '').replace(/"/g, '""')
  ]);
  const csv = '\uFEFF' + [head, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\r\n');
  download('masareefy-' + todayStr() + '.csv', csv, 'text/csv;charset=utf-8');
  toast('تم تصدير ' + state.tx.length + ' عملية');
}
function exportJSON() {
  download('masareefy-backup-' + todayStr() + '.json', JSON.stringify(state, null, 2), 'application/json');
  toast('تم إنشاء النسخة الاحتياطية');
}
function importJSON() {
  const input = document.createElement('input');
  input.type = 'file'; input.accept = '.json,application/json';
  input.onchange = () => {
    const file = input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (!data || !Array.isArray(data.tx)) throw new Error('bad');
        const ok = confirm(`الملف فيه ${data.tx.length} عملية. هيتم استبدال بياناتك الحالية. تكمل؟`);
        if (!ok) return;
        state = { ...defaultState(), ...data, settings: { ...defaultState().settings, ...(data.settings || {}) } };
        save(); applyTheme(); render(); toast('تم استرجاع البيانات');
      } catch (e) { toast('الملف غير صالح'); }
    };
    reader.readAsText(file);
  };
  input.click();
}

function monthSummaryText(key) {
  const t = totals(key);
  const inc = monthIncome(key) || t.inc;
  const byCat = spendByCat(key);
  const top = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
  const saved = inc - t.exp;
  const lines = ['ملخص مصاريفي — ' + monthLabel(key), 'الدخل: ' + money(inc), 'المصروف: ' + money(t.exp)];
  if (inc > 0) lines.push((saved >= 0 ? 'الادخار: ' : 'العجز: ') + money(Math.abs(saved)) + ' (' + pct((saved / inc) * 100) + ' من الدخل)');
  if (top) lines.push('أكبر بند: ' + (CAT[top[0]] || CAT.other).name + ' (' + money(top[1]) + ')');
  lines.push('— من تطبيق مصاريفي: ' + location.origin + location.pathname);
  return lines.join('\n');
}
function shareMonthSummary() {
  const text = monthSummaryText(month);
  if (navigator.share) {
    navigator.share({ title: 'ملخص مصاريفي', text }).catch(() => {});
  } else if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => toast('تم نسخ ملخص الشهر'), () => toast('تعذّر النسخ'));
  } else {
    toast('الملخص جاهز في صفحة التقارير');
  }
}

function shareApp() {
  const url = location.origin + location.pathname;
  if (navigator.share) {
    navigator.share({ title: 'مصاريفي', text: 'تطبيق مصاريفي — تابع مصاريفك وميزانيتك بالجنيه المصري، وبيشتغل بدون نت.', url }).catch(() => {});
  } else {
    navigator.clipboard && navigator.clipboard.writeText(url).then(() => toast('تم نسخ اللينك'), () => toast(url));
  }
}

/* ============================ الإعدادات ============================ */
function renderSettings() {
  const inc = state.settings.income;
  const t = totals(monthKey());
  return `<main class="page">
    <div class="section-head" style="margin-top:6px">
      <div class="row" style="gap:8px">
        <button class="icon-btn" style="background:var(--card);color:var(--ink);border-color:var(--line)" data-act="go-home" aria-label="رجوع"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
        <h2 style="font-size:19px">الإعدادات</h2>
      </div>
    </div>
    <div class="card pad" style="margin-bottom:14px">
      <div class="row" style="gap:12px">
        <div class="brand-mark" style="width:46px;height:46px;border-radius:15px;background:linear-gradient(160deg,var(--brand-2),var(--brand));display:grid;place-items:center">
          <svg viewBox="0 0 24 24" style="width:22px;height:22px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18"/></svg>
        </div>
        <div class="grow"><b style="font-size:15px">مصاريفي</b><div class="small muted">${state.tx.length} عملية · ${Object.keys(state.budgets).length} بند بميزانية</div></div>
      </div>
      <div class="divider" style="margin:14px 0"></div>
      <button class="setting" style="padding-top:4px" data-act="edit-income">
        <span class="ic">${ic('wallet')}</span>
        <span class="tx"><span class="t1">الدخل الشهري</span><span class="t2">${inc > 0 ? money(inc) + ' — يُستخدم كمرجع للميزانية' : 'حدّده عشان تعرف المتبقي وتوقعات الشهر'}</span></span>
        <span class="arrow">${ic('edit')}</span>
      </button>
      <div class="setting" style="display:block;padding-bottom:6px">
        <div class="row" style="gap:12px;margin-bottom:10px">
          <span class="ic">${ic('moon')}</span>
          <span class="tx"><span class="t1">المظهر</span><span class="t2">فاتح، غامق، أو حسب الجهاز</span></span>
        </div>
        <div class="seg" style="margin:0">
          ${[['light','فاتح'],['dark','غامق'],['auto','تلقائي']].map(([v, n]) =>
            `<button data-act="set-theme" data-v="${v}" aria-pressed="${state.settings.theme === v}">${n}</button>`).join('')}
        </div>
      </div>
    </div>
    <div class="section">
      <div class="section-head"><h2>بياناتك</h2><span class="tiny muted">على جهازك فقط</span></div>
      <div class="card pad">
        <button class="setting" data-act="export-csv"><span class="ic">${ic('file')}</span><span class="tx"><span class="t1">تصدير CSV</span><span class="t2">كل العمليات لملف يفتح في Excel</span></span><span class="arrow">←</span></button>
        <button class="setting" data-act="export-json"><span class="ic">${ic('save')}</span><span class="tx"><span class="t1">نسخة احتياطية</span><span class="t2">ملف JSON بكل شيء</span></span><span class="arrow">←</span></button>
        <button class="setting" data-act="import-json"><span class="ic">${ic('download')}</span><span class="tx"><span class="t1">استرجاع نسخة</span><span class="t2">استورد ملف سبق صدّرته</span></span><span class="arrow">←</span></button>
        <button class="setting" data-act="reset-data"><span class="ic" style="background:var(--danger-soft);color:var(--danger)">${ic('trash')}</span><span class="tx"><span class="t1" style="color:var(--danger)">مسح كل البيانات</span><span class="t2">مش هينفع ترجع بعدها</span></span><span class="arrow">←</span></button>
      </div>
    </div>
    <div class="section">
      <div class="section-head"><h2>التطبيق</h2></div>
      <div class="card pad">
        <button class="setting" data-act="install"><span class="ic">${ic('phone')}</span><span class="tx"><span class="t1">تثبيت على الشاشة الرئيسية</span><span class="t2">${window.matchMedia('(display-mode: standalone)').matches ? 'مثبّت بالفعل ✓' : 'يشتغل كتطبيق بدون نت'}</span></span><span class="arrow">←</span></button>
        <button class="setting" data-act="share-app"><span class="ic">${ic('share')}</span><span class="tx"><span class="t1">شارك التطبيق</span><span class="t2">ابعت اللينك لحد يستفيد</span></span><span class="arrow">←</span></button>
        <div class="setting" style="cursor:default"><span class="ic">${ic('lock')}</span><span class="tx"><span class="t1">خصوصيتك</span><span class="t2">مفيش حساب ومفيش سيرفر — كل حاجة على جهازك</span></span></div>
        <div class="setting" style="cursor:default"><span class="ic">${ic('info')}</span><span class="tx"><span class="t1">الإصدار</span><span class="t2">1.0.0 · يعمل بدون إنترنت</span></span></div>
      </div>
    </div>
    <div class="footer-note">مصاريفي · صُنع ليكون بسيط وسريع<br>بياناتك مش بتطلع من جهازك أبدًا</div>
  </main>`;
}

function openIncomeSheet() {
  const override = state.monthIncome[monthKey()];
  openSheet(`${sheetHeader('الدخل الشهري', 'بيُستخدم لحساب المتبقي والتوقعات')}
    <div class="field"><label for="incDefault">الدخل الشهري الافتراضي</label>
      <input id="incDefault" data-autofocus class="input" type="text" inputmode="decimal" value="${state.settings.income || ''}" placeholder="مثال: 12000"></div>
    <div class="field"><label for="incMonth">دخل ${monthLabel(monthKey())} (لو مختلف)</label>
      <input id="incMonth" class="input" type="text" inputmode="decimal" value="${override != null ? override : ''}" placeholder="اتركه فاضي لاستخدام الافتراضي"></div>
    <div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">إلغاء</button><button class="btn" data-act="save-income">حفظ</button></div>
    <div class="tiny muted" style="text-align:center;margin-top:10px">تقدر تسجّل دخل فعلي كعملية من زر الإضافة كمان</div>`);
}

function openEditBudgetSheet() {
  openSheet(`${sheetHeader('تعديل الحدود', 'اكتب حد شهري لكل بند (فاضي = بدون حد)')}
    <div style="max-height:52dvh;overflow:auto">
      ${EXPENSE_CATS.map(c => `<div class="row" style="gap:10px;padding:7px 0;border-bottom:1px solid var(--line)">
        <span style="font-size:17px">${ic(c.icon)}</span>
        <span class="small grow">${esc(c.name)}</span>
        <input class="input" style="width:110px;padding:8px 10px;font-size:14px;text-align:left" type="text" inputmode="decimal" data-limit-cat="${c.id}" value="${state.budgets[c.id] || ''}" placeholder="—" aria-label="حد ${esc(c.name)}">
      </div>`).join('')}
    </div>
    <div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">إلغاء</button><button class="btn" data-act="save-budget">حفظ الحدود</button></div>`);
}

function openResetSheet() {
  openSheet(`${sheetHeader('مسح كل البيانات', 'مش هينفع ترجع بعد المسح')}
    <div class="card pad" style="margin-bottom:14px;background:var(--danger-soft);border-color:transparent">
      <b style="font-size:13px;color:var(--danger)">هيتم مسح ${state.tx.length} عملية و${Object.keys(state.budgets).length} حد ميزانية و${state.goals.length} هدف.</b>
      <div class="small" style="margin-top:6px;color:var(--danger)">لو محتاج تحتفظ بيهم، اعمل نسخة احتياطية الأول.</div>
    </div>
    <div class="sheet-actions"><button class="btn ghost" data-act="close-sheet">إلغاء</button><button class="btn danger" data-act="confirm-reset">امسح كل شيء</button></div>`);
}

/* ============================ البداية ============================ */
function openOnboarding() {
  openSheet(`${sheetHeader('أهلًا في مصاريفي', 'تابع فلوسك في دقيقة — بدون حساب وبدون نت')}
    <div class="card pad" style="margin-bottom:14px">
      <div class="row" style="gap:10px;margin-bottom:10px"><span class="onb-ic">${ic('wallet')}</span><div><b class="small">سجّل مصاريفك بسرعة</b><div class="tiny muted">مبلغ وبند وخلاص — أقل من 10 ثواني.</div></div></div>
      <div class="row" style="gap:10px;margin-bottom:10px"><span class="onb-ic">${ic('target')}</span><div><b class="small">ميزانية تنبهك قبل ما تتجاوز</b><div class="tiny muted">حد لكل بند + توزيع تلقائي ذكي.</div></div></div>
      <div class="row" style="gap:10px"><span class="onb-ic">${ic('chart')}</span><div><b class="small">تقارير وتوقعات</b><div class="tiny muted">تعرف فلوسك راحت فين وهتوصل لإيه آخر الشهر.</div></div></div>
    </div>
    <div class="field"><label for="obIncome">دخلك الشهري (اختياري)</label>
      <input id="obIncome" class="input" type="text" inputmode="decimal" placeholder="مثال: 12000">
      <div class="tiny muted" style="margin-top:6px">بيساعدنا نحسب المتبقي ومعدل الادخار. تقدر تغيّره في أي وقت.</div></div>
    <div class="sheet-actions" style="flex-direction:column">
      <button class="btn block" data-act="ob-start">يلا نبدأ</button>
      <button class="btn ghost block" data-act="ob-first-tx">سجّل أول مصروف</button>
    </div>
    <div class="tiny muted" style="text-align:center;margin-top:12px">مفيش تسجيل ومفيش سيرفر — بياناتك على جهازك بس.</div>`);
}

/* ============================ التوجيه والأحداث ============================ */
let deferredPrompt = null;

function updateTabbar() {
  $$('.tab').forEach(b => {
    const on = b.dataset.view === view || (view === 'settings' && b.dataset.view === 'home');
    if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
}

function render() {
  const el = $('#view');
  let html = '';
  if (view === 'home') html = renderHome();
  else if (view === 'txns') html = renderTxns();
  else if (view === 'budget') html = renderBudget();
  else if (view === 'reports') html = renderReports();
  else if (view === 'settings') html = renderSettings();
  el.innerHTML = html;
  updateTabbar();
  const ins = el.querySelector('.insights');
  if (ins) ins.scrollLeft = 0;
}

function go(v) {
  if (view === v) { render(); return; }
  view = v;
  if (v === 'txns') txnFilter.month = month;
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function changeMonth(delta) {
  const target = view === 'txns' ? txnFilter.month : month;
  const next = addMonths(target, delta);
  if (next > monthKey()) return;
  if (view === 'txns') txnFilter.month = next;
  else month = next;
  render();
}

document.addEventListener('click', (e) => {
  if (e.target.closest('#toastAct')) {
    const fn = toastActFn; toastActFn = null;
    const el = $('#toast'); el.classList.remove('show');
    setTimeout(() => { el.hidden = true; el.innerHTML = ''; }, 240);
    if (fn) fn();
    return;
  }
  if (e.target.closest('[data-close]')) { closeSheet(); return; }
  const tab = e.target.closest('.tab');
  if (tab) { go(tab.dataset.view); return; }
  const el = e.target.closest('[data-act]');
  if (!el) {
    if (e.target.id === 'backdrop') closeSheet();
    return;
  }
  const act = el.dataset.act;
  const v = el.dataset.v;
  const id = el.dataset.id;
  switch (act) {
    case 'add': openTxSheet(null); break;
    case 'edit-tx': { const t = state.tx.find(x => x.id === id); if (t) openTxSheet(t); break; }
    case 'save-tx': saveTxFromSheet(); break;
    case 'delete-tx': if (sheetForm && sheetForm.id) deleteTx(sheetForm.id); break;
    case 'confirm-delete': {
      deleteTx(id);
      break;
    }
    case 'set-type': {
      syncSheetFields();
      sheetForm.type = v;
      if (!(v === 'income' ? INCOME_CATS : EXPENSE_CATS).some(c => c.id === sheetForm.cat)) sheetForm.cat = v === 'income' ? 'salary' : 'food';
      renderTxSheet();
      break;
    }
    case 'set-cat': syncSheetFields(); sheetForm.cat = v; renderTxSheet(); break;
    case 'repeat-last': {
      const last = lastTx();
      if (!last) break;
      sheetForm.type = last.type;
      sheetForm.cat = last.cat;
      sheetForm.amount = String(last.amount);
      sheetForm.note = last.note || '';
      sheetForm.method = last.method || 'cash';
      renderTxSheet();
      break;
    }
    case 'quick-amt': {
      syncSheetFields();
      sheetForm.amount = String(v);
      renderTxSheet();
      break;
    }
    case 'quick-limit': { const inp = $('#limitAmount'); if (inp) inp.value = v; break; }
    case 'quick-goal': { const inp = $('#goalAmt'); if (inp) inp.value = v; break; }
    case 'close-sheet': closeSheet(); break;
    case 'go-home': go('home'); break;
    case 'go-settings': go('settings'); break;
    case 'go-budget': go('budget'); break;
    case 'go-reports': go('reports'); break;
    case 'go-txns': go('txns'); break;
    case 'prev-month': changeMonth(-1); break;
    case 'next-month': changeMonth(1); break;
    case 'filter-type': txnFilter.type = v; render(); break;
    case 'toggle-scope': txnFilter.all = !txnFilter.all; render(); break;
    case 'cat-drill': openCatDrill(el.dataset.cat); break;
    case 'day-drill': openDaySheet(Number(el.dataset.day)); break;
    case 'fix-recurring': openFixedSheet({ title: el.dataset.note || '', amount: Number(el.dataset.amount) || 0, cat: el.dataset.cat }); break;
    case 'add-day': openTxSheet(null, el.dataset.day); break;
    case 'share-image': shareMonthImage(); break;
    case 'import-csv': importCSV(); break;
    case 'csv-import': runCsvImport(); break;
    case 'print-report': window.print(); break;
    case 'filter-cat': txnFilter.cat = v; render(); break;
    case 'set-limit': openLimitSheet(el.dataset.cat); break;
    case 'save-limit': {
      const inp = $('#limitAmount');
      const val = round2(parseFloat(String(inp.value).replace(',', '.')));
      const cat = el.dataset.cat;
      if (val > 0) state.budgets[cat] = val; else delete state.budgets[cat];
      save(); closeSheet(); render(); toast(val > 0 ? 'تم تحديد الحد' : 'تم إزالة الحد');
      break;
    }
    case 'clear-limit': delete state.budgets[el.dataset.cat]; save(); closeSheet(); render(); toast('تم إزالة الحد'); break;
    case 'edit-budget': openEditBudgetSheet(); break;
    case 'save-budget': {
      $$('[data-limit-cat]').forEach(inp => {
        const cat = inp.dataset.limitCat;
        const val = round2(parseFloat(String(inp.value).replace(',', '.')));
        if (val > 0) state.budgets[cat] = val; else delete state.budgets[cat];
      });
      save(); closeSheet(); render(); toast('تم حفظ الحدود');
      break;
    }
    case 'all-insights': openSheet(sheetHeader('كل الملاحظات', 'محسوبة من بيانات ' + monthLabel(month)) + insightsFor(month).map(insightCardHTML).join('') + '<div class="sheet-actions"><button class="btn block" data-act="close-sheet">تمام</button></div>'); break;
    case 'smart-budget': openSmartBudget(); break;
    case 'apply-smart': {
      state.budgets = suggestBudgets();
      save(); closeSheet(); render(); toast('تم تطبيق التوزيع');
      break;
    }
    case 'add-goal': openGoalSheet(); break;
    case 'save-goal': {
      const title = ($('#gTitle').value || '').trim();
      const target = round2(parseFloat(String($('#gTarget').value).replace(',', '.')));
      if (!title) { toast('اكتب اسم الهدف'); return; }
      if (!target || target <= 0) { toast('اكتب مبلغ صحيح'); return; }
      state.goals.push({ id: uid(), title: title.slice(0, 40), target, saved: 0, createdAt: Date.now() });
      save(); closeSheet(); render(); toast('تم إضافة الهدف');
      break;
    }
    case 'add-to-goal': openAddToGoal(id); break;
    case 'save-goal-amt': {
      const g = state.goals.find(x => x.id === id);
      const amt = round2(parseFloat(String($('#goalAmt').value).replace(',', '.')));
      if (!g) return;
      if (!amt || amt <= 0) { toast('اكتب مبلغ صحيح'); return; }
      g.saved = round2(g.saved + amt);
      save(); closeSheet(); render(); toast('تم إضافة ' + money(amt) + ' للهدف');
      break;
    }
    case 'del-goal': {
      if (!confirm('تحذف الهدف ده؟')) return;
      state.goals = state.goals.filter(x => x.id !== id);
      save(); render(); toast('تم حذف الهدف');
      break;
    }
    case 'add-fixed': openFixedSheet(); break;
    case 'save-fixed': {
      const title = ($('#fxTitle').value || '').trim();
      const amount = round2(parseFloat(String($('#fxAmount').value).replace(',', '.')));
      const cat = $('#fxCat').value;
      if (!title) { toast('اكتب اسم المصروف'); return; }
      if (!amount || amount <= 0) { toast('اكتب مبلغ صحيح'); return; }
      const dayEl = $('#fxDay');
      const day = clamp(parseInt((dayEl && dayEl.value) || '1', 10) || 1, 1, 28);
      state.fixed.push({ id: uid(), title: title.slice(0, 40), amount, cat, day });
      save(); closeSheet(); render(); toast('تم إضافة المصروف الثابت');
      break;
    }
    case 'del-fixed': {
      if (!confirm('تحذف المصروف الثابت ده؟')) return;
      state.fixed = state.fixed.filter(x => x.id !== id);
      save(); render();
      break;
    }
    case 'record-fixed': {
      const fx = state.fixed.find(x => x.id === id);
      if (!fx) return;
      const day = Math.min(new Date().getDate(), daysInMonth(month));
      state.tx.push({ id: uid(), type: 'expense', amount: fx.amount, cat: fx.cat, date: month + '-' + String(day).padStart(2, '0'), note: fx.title, method: 'cash', fixedId: fx.id, createdAt: Date.now() });
      save(); render(); toast('تم تسجيل ' + fx.title);
      break;
    }
    case 'edit-income': openIncomeSheet(); break;
    case 'save-income': {
      const def = round2(parseFloat(String($('#incDefault').value).replace(',', '.')));
      const ov = String($('#incMonth').value).trim();
      state.settings.income = def > 0 ? def : 0;
      if (ov) {
        const o = round2(parseFloat(ov.replace(',', '.')));
        if (o > 0) state.monthIncome[monthKey()] = o; else delete state.monthIncome[monthKey()];
      } else delete state.monthIncome[monthKey()];
      save(); closeSheet(); render(); toast('تم حفظ الدخل');
      break;
    }
    case 'set-theme': state.settings.theme = v; save(); applyTheme(); render(); break;
    case 'export-csv': exportCSV(); break;
    case 'export-json': exportJSON(); break;
    case 'import-json': importJSON(); break;
    case 'share-app': shareApp(); break;
    case 'share-summary': shareMonthSummary(); break;
    case 'reset-data': openResetSheet(); break;
    case 'confirm-reset': {
      state = defaultState();
      state.settings.onboarded = true;
      save(); closeSheet(); month = monthKey(); txnFilter = { q: '', type: 'all', cat: 'all', month: monthKey() };
      go('home'); render(); toast('تم مسح كل البيانات');
      break;
    }
    case 'install': doInstall(); break;
    case 'ob-start': {
      const val = round2(parseFloat(String($('#obIncome').value).replace(',', '.')));
      if (val > 0) state.settings.income = val;
      state.settings.onboarded = true; save(); closeSheet(); render();
      if (val > 0) toast('تمام! حدد ميزانيتك من تبويب الميزانية');
      break;
    }
    case 'ob-first-tx': {
      const val = round2(parseFloat(String($('#obIncome').value).replace(',', '.')));
      if (val > 0) state.settings.income = val;
      state.settings.onboarded = true; save(); closeSheet(); openTxSheet(null);
      break;
    }
    default: break;
  }
});

document.addEventListener('change', (e) => {
  const sel = e.target.closest('[data-act="csv-map"]');
  if (sel && csvState) {
    csvState.map[sel.dataset.field] = Number(sel.value);
    renderCsvSheet();
  }
});

document.addEventListener('input', (e) => {
  if (e.target.id === 'txSearch') {
    txnFilter.q = e.target.value;
    clearTimeout(window.__searchT);
    window.__searchT = setTimeout(() => {
      const pos = e.target.selectionStart;
      render();
      const inp = $('#txSearch');
      if (inp) { inp.focus(); try { inp.setSelectionRange(pos, pos); } catch (err) {} }
    }, 220);
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeSheet();
});

async function doInstall() {
  if (deferredPrompt) {
    deferredPrompt.prompt();
    try {
      const res = await deferredPrompt.userChoice;
      if (res && res.outcome === 'accepted') toast('تم تثبيت التطبيق');
    } catch (err) {}
    deferredPrompt = null;
    render();
  } else if (window.matchMedia('(display-mode: standalone)').matches) {
    toast('التطبيق مثبّت بالفعل ✓');
  } else {
    openSheet(`${sheetHeader('تثبيت مصاريفي', 'خطوتين بسيطتين')}
      <div class="card pad">
        <div class="small" style="line-height:2">
          <b>على أندرويد (Chrome):</b><br>
          ١. افتح قائمة المتصفح (⋮) فوق على اليمين.<br>
          ٢. اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».<br><br>
          <b>على آيفون (Safari):</b><br>
          ١. اضغط زر المشاركة (المربع اللي فوقه سهم).<br>
          ٢. اختار «إضافة إلى الشاشة الرئيسية».
        </div>
      </div>
      <div class="sheet-actions"><button class="btn block" data-act="close-sheet">تمام</button></div>`);
  }
}

/* ============================ تفاصيل بند ============================ */
function openCatDrill(catId) {
  const c = CAT[catId] || CAT.other;
  const list = state.tx
    .filter(t => t.type === 'expense' && monthOf(t.date) === month && t.cat === catId)
    .sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt || 0) - (a.createdAt || 0));
  const total = list.reduce((a, t) => a + Number(t.amount || 0), 0);
  const avg = list.length ? total / list.length : 0;
  const dayAvg = total / Math.max(daysElapsed(month), 1);
  const limit = Number(state.budgets[catId] || 0);
  const allExp = totals(month).exp;
  const usedPct = allExp > 0 ? (total / allExp) * 100 : 0;
  const big = list.slice().sort((a, b) => b.amount - a.amount)[0];
  openSheet(`${sheetHeader(c.name, monthLabel(month) + ' · ' + list.length + ' عملية')}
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
      <div class="row" style="justify-content:space-between"><span class="small" style="font-weight:700">جاهز للاستيراد</span><span class="small tnum">${num(fresh)} عملية</span></div>
      <div class="tiny muted" style="margin-top:6px">مصروف ${money(totalExp)}${totalInc ? ' · دخل ' + money(totalInc) : ''}${bad ? ' · ' + bad + ' صف هيتخطى (تاريخ أو مبلغ غير صالح)' : ''}${dupes.length ? ' · ' + dupes.length + ' مكرر موجود بالفعل' : ''}</div>
    </div>
    ${preview.length ? `<div class="csv-preview">${preview.map(x => `<div class="csv-row">
        <span class="avatar" style="background:${(CAT[x.cat] || CAT.other).color}1A">${ic((CAT[x.cat] || CAT.other).icon)}</span>
        <div class="grow"><b>${esc(x.note || (CAT[x.cat] || CAT.other).name)}</b><div class="tiny muted">${dayLabel(x.date)} · ${(CAT[x.cat] || CAT.other).name}</div></div>
        <span class="tnum ${x.type === 'income' ? 'tone-good' : ''}" style="font-weight:800;font-size:12.5px">${x.type === 'income' ? '+' : '−'}${num(x.amount)}</span>
      </div>`).join('')}</div>` : ''}
    <div class="sheet-actions">
      <button class="btn ghost" data-act="close-sheet">إلغاء</button>
      <button class="btn" data-act="csv-import" ${fresh ? '' : 'disabled'}>استورد ${fresh} عملية</button>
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
  toast('تم استيراد ' + added + ' عملية' + (skipped ? ' وتخطي ' + skipped + ' مكرر' : ''));
}

/* ============================ التشغيل ============================ */
function init() {
  state = loadState();
  applyTheme();
  month = monthKey();
  txnFilter.month = monthKey();
  if (!state.settings.onboarded && !state.tx.length) {
    render();
    setTimeout(openOnboarding, 250);
  } else {
    render();
  }
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (state.settings.theme === 'auto') { applyTheme(); }
  });
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); deferredPrompt = e;
    if (view === 'home') render();
  });
  window.addEventListener('appinstalled', () => { deferredPrompt = null; state.settings.installDismissed = true; save(); });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      const cur = monthKey();
      if (cur !== month && month < cur) { /* المستخدم بيتصفح شهر قديم: منقفشش */ }
      applyTheme();
    }
  });
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(err => console.warn('SW failed', err));
    });
  }
}

init();
