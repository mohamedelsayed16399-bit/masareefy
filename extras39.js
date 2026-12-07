/* مصاريفي — وحدات إضافية 39 (البادئة x40 عشان x39 مستخدمة في extras38)
   1) استقبال المشاركة من أندرويد (share_target): نص فيه مبلغ يفتح عملية جديدة
      والمبلغ متعبّي، ونص عادي يفتحها بالوصف متعبّي، وبعدها الـquery بيتنضّف.
   2) تذكير يومي: إشعار واحد في اليوم + وقت ومفتاح في الإعدادات، ولو الإذن
      مرفوض فيه زرار لإعادة الطلب وتنبيه جوه التطبيق بدل الإشعار.
   3) نسخة احتياطية أسبوعية تلقائية + تنبيه بعد ٧ أيام + استرجاع من الإعدادات.
*/
'use strict';

/* ==========================================================================
   0) دوال نصية نقية — بتتختبر لوحدها من غير DOM
   ========================================================================== */
function x40Digits(s) {
  const ar = '٠١٢٣٤٥٦٧٨٩';
  const fa = '۰۱۲۳۴۵۶۷۸۹';
  return String(s == null ? '' : s)
    .replace(/[٠-٩]/g, (d) => String(ar.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String(fa.indexOf(d)));
}

function x40Num(token) {
  const v = parseFloat(String(token).replace(/[,\s]/g, ''));
  return isFinite(v) ? v : NaN;
}

const X40_CUR = '(?:جنيه|ج\\.?\\s?م|egp|le\\b|l\\.e|pounds?|pound)';
const X40_AMT = '(\\d[\\d,]*(?:\\.\\d{1,2})?)';

/* بيرجّع {amount, note}: المبلغ أول رقم منطقي، والوصف باقي النص */
function x40ParseShare(raw) {
  const src = String(raw == null ? '' : raw);
  const text = x40Digits(src)
    .replace(/[\u200e\u200f\u061c]/g, ' ')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) return { amount: null, note: '' };

  let amount = null;
  let matched = '';

  /* (أ) رقم جنبه عملة — أقوى إشارة */
  const near = [
    new RegExp(X40_AMT + '\\s*' + X40_CUR, 'i'),
    new RegExp(X40_CUR + '\\s*[:=]?\\s*' + X40_AMT, 'i')
  ];
  for (const re of near) {
    const m = text.match(re);
    if (!m) continue;
    const v = x40Num(m[1]);
    if (isFinite(v) && v > 0 && v <= 1000000) { amount = v; matched = m[1]; break; }
  }

  /* (ب) أول رقم منطقي، مع استبعاد الموبايل/الكارت/التاريخ/السنة/الوقت */
  if (amount == null) {
    const re = /(\d[\d,]*(?:\.\d{1,2})?)/g;
    let m;
    while ((m = re.exec(text))) {
      const tok = m[1];
      const digits = tok.replace(/[^\d]/g, '');
      const before = text[m.index - 1] || '';
      const after = text[m.index + tok.length] || '';
      if (digits.length >= 9) continue;
      if (/[\/\-:]/.test(before) || /[\/\-:]/.test(after)) continue;
      if (after === '%') continue;
      const v = x40Num(tok);
      if (!isFinite(v) || v <= 0 || v > 1000000) continue;
      if (/^\d{4}$/.test(digits) && v >= 1900 && v <= 2100) continue;
      amount = v;
      matched = tok;
      break;
    }
  }

  /* لينك لوحده: سيبنا النص زي ما هو بدل ما نبوّظ شكل العنوان */
  if (/^https?:\/\/\S+$/i.test(text)) return { amount: amount, note: text.slice(0, 60) };

  let note = text;
  if (matched) note = note.split(matched).join(' ');
  note = note
    .replace(new RegExp(X40_CUR, 'gi'), ' ')
    .replace(/[\[\](){}<>|«»،؛.]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  note = note.replace(/^[\s\-–—·]+|[\s\-–—·]+$/g, '');
  if (note.length > 60) {
    let cut = note.slice(0, 57);
    const sp = cut.lastIndexOf(' ');
    if (sp > 30) cut = cut.slice(0, sp);
    note = cut.replace(/[\s,،\-–—·]+$/, '') + '…';
  }
  return { amount: amount, note: note };
}

/* النص اللي بيتحط في خانة الملاحظة من باراميترات المشاركة */
function x40ShareText(sp) {
  if (!sp) return '';
  const parts = [];
  if (sp.text) parts.push(sp.text);
  if (sp.title) parts.push(sp.title);
  let out = parts.join(' — ').trim();
  if (!out && sp.url) out = sp.url;
  return out;
}

if (typeof window !== 'undefined') {
  window.x40ParseShare = x40ParseShare;
  window.x40ShareText = x40ShareText;
}

/* ==========================================================================
   1) استقبال المشاركة (share_target)
   ========================================================================== */
let x40ShareDone = false;

function x40ShareParams() {
  try {
    const p = new URL(location.href).searchParams;
    const text = (p.get('text') || '').trim();
    const title = (p.get('title') || '').trim();
    const url = (p.get('url') || '').trim();
    if (!text && !title && !url) return null;
    return { text: text, title: title, url: url };
  } catch (e) { return null; }
}

function x40CleanQuery() {
  try {
    const u = new URL(location.href);
    if (!u.search) return;
    history.replaceState(history.state, '', u.pathname + u.hash);
  } catch (e) { /* لو المتصفح رافض، مش مشكلة */ }
}

let x40ShareData = null;

function x40ReadShare() {
  if (x40ShareData) return x40ShareData;
  const sp = x40ShareParams();
  if (!sp) return null;
  const raw = x40ShareText(sp);
  const parsed = x40ParseShare(raw);
  x40ShareData = {
    raw: raw,
    amount: parsed.amount,
    note: parsed.note || (sp.url ? sp.url.slice(0, 60) : '')
  };
  x40CleanQuery();
  return x40ShareData;
}

/* بيحط شريط «من المشاركة» وخانة وصف قصيرة في شيت العملية.
   بيتنادى بعد كل رسم للشيت عشان مايختفيش لو المستخدم غيّر البند. */
function x40DecorateSheet() {
  const d = x40ShareData;
  if (!d) return;
  const body = document.getElementById('sheetBody');
  if (!body || !document.getElementById('fAmount')) return;

  /* القيمة الحالية من الشيت نفسه، عشان تعديل المستخدم مايضيعش مع إعادة الرسم */
  const noteVal = (typeof sheetForm === 'object' && sheetForm && sheetForm.note) || d.note || '';
  d.note = noteVal;

  if (!body.querySelector('.x40-share')) {
    const div = document.createElement('div');
    div.className = 'x40-share';
    div.innerHTML = ic('share') + '<span class="x40-t">' + esc(noteVal || 'من المشاركة') + '</span>';
    const seg = body.querySelector('.seg');
    if (seg) seg.parentNode.insertBefore(div, seg); else body.insertBefore(div, body.firstChild);
  } else {
    const t = body.querySelector('.x40-share .x40-t');
    if (t) t.textContent = noteVal || 'من المشاركة';
  }

  if (noteVal && !document.getElementById('x40note')) {
    const html = '<div class="field" id="x40noteField">' +
      '<label for="x40note">الوصف من المشاركة</label>' +
      '<input id="x40note" class="input" type="text" maxlength="60" autocomplete="off" value="' + esc(noteVal) + '">' +
      '</div>';
    const anchor = body.querySelector('.amount-field') || body.querySelector('.seg');
    if (anchor) anchor.insertAdjacentHTML('afterend', html); else body.insertAdjacentHTML('beforeend', html);
  }

  const inp = document.getElementById('x40note');
  if (inp && !inp.dataset.x40bound) {
    inp.dataset.x40bound = '1';
    inp.addEventListener('input', () => {
      const f = document.getElementById('fNote');
      if (f) f.value = inp.value;
      if (typeof sheetForm === 'object' && sheetForm) sheetForm.note = inp.value;
    });
  }
}

/* بيرسم شاشة العملية الجديدة من بيانات المشاركة. بترجع false لو مفيش مشاركة */
function x40PaintShare() {
  const d = x40ReadShare();
  if (!d) return false;
  try {
    /* لو المستخدم حفظ العملية خلاص، منرجعش نفتح الشيت */
    const already = (state.tx || []).some((t) => d.note && t.note === d.note);
    if (already) { x40ShareDone = true; return false; }

    if (typeof openTxSheet !== 'function') return false;
    openTxSheet(null);
    if (typeof sheetForm !== 'object' || !sheetForm) return false;
    sheetForm.type = 'expense';
    if (d.amount) sheetForm.amount = String(d.amount);
    if (d.note) sheetForm.note = d.note;
    if (typeof renderTxSheet === 'function') renderTxSheet();

    /* خانة الملاحظة المخفية لازم تبقى متزامنة مع الوصف الجاي من المشاركة */
    const nf0 = document.getElementById('fNote');
    if (nf0 && d.note) nf0.value = d.note;

    x40DecorateSheet();

    const af = document.getElementById('fAmount');
    if (af) {
      if (!d.amount) { try { af.focus({ preventScroll: true }); } catch (e) {} }
      else { try { af.blur(); } catch (e) {} }
    }

    if (!x40ShareDone && typeof toast === 'function') {
      toast(d.amount ? 'المبلغ اتعبّى من المشاركة — راجع واحفظ' : 'الوصف اتعبّى من المشاركة — حدد المبلغ');
    }
    x40ShareDone = true;
    return true;
  } catch (e) { console.error('x40 share', e); return false; }
}

/* ==========================================================================
   2) التذكير اليومي
   ========================================================================== */
const X40_REMIND_DEFAULT = '20:30';

function x40Perm() {
  return ('Notification' in window) ? Notification.permission : 'unsupported';
}

function x40RemindOn() { return state.settings.remindOn === 'on'; }

function x40RemindTime() {
  const raw = String(state.settings.remindAt || X40_REMIND_DEFAULT);
  const m = raw.match(/^(\d{1,2}):(\d{2})$/);
  return {
    h: m ? clamp(Number(m[1]), 0, 23) : 20,
    m: m ? clamp(Number(m[2]), 0, 59) : 30
  };
}

function x40TimeLabel(raw) {
  const m = String(raw || X40_REMIND_DEFAULT).match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return X40_REMIND_DEFAULT;
  let h = Number(m[1]);
  const mi = m[2];
  const half = h < 12 ? 'ص' : 'م';
  h = h % 12 || 12;
  return h + ':' + mi + ' ' + half;
}

function x40SpentToday() {
  return (state.tx || []).some((t) => t.date === todayStr() && t.type !== 'income');
}

function x40RemindPending() {
  if (!x40RemindOn()) return false;
  const t = x40RemindTime();
  const due = new Date();
  due.setHours(t.h, t.m, 0, 0);
  if (new Date() < due) return false;
  if (x40SpentToday()) return false;
  if (state.settings.remindDay === todayStr()) return false;
  if (state.settings.remindDismissDay === todayStr()) return false;
  return true;
}

async function x40Notify() {
  if (x40Perm() !== 'granted') return false;
  const title = 'مصاريفي — سجّل مصروف النهاردة';
  const body = 'لسه مفيش مصاريف متسجلة النهاردة. سجّلها في ثانية وهتعرف فلوسك رايحة فين.';
  const opts = {
    body: body,
    tag: 'masareefy-daily',
    icon: './icon-192.png',
    badge: './icon-192.png',
    dir: 'rtl',
    lang: 'ar'
  };
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && reg.showNotification) { await reg.showNotification(title, opts); return true; }
    }
    new Notification(title, opts);
    return true;
  } catch (e) { return false; }
}

let x40TickAt = 0;
async function x40Tick() {
  try {
    if (!x40RemindPending()) return;
    if (Date.now() - x40TickAt < 20000) return;
    x40TickAt = Date.now();
    if (x40Perm() === 'granted') {
      const ok = await x40Notify();
      if (ok) {
        state.settings.remindDay = todayStr();
        save();
        if (typeof render === 'function' && view === 'home') render();
      }
    } else if (typeof render === 'function' && view === 'home' && !document.querySelector('[data-x40="banner"]')) {
      /* مفيش إذن: التنبيه بيظهر جوه التطبيق */
      render();
    }
  } catch (e) { /* التذكير مش أساسي */ }
}

async function x40AskPerm() {
  if (!('Notification' in window)) {
    toast('جهازك مش بيدعم الإشعارات — التذكير هيظهر جوه التطبيق');
    return;
  }
  let p = Notification.permission;
  if (p === 'default') {
    try { p = await Notification.requestPermission(); } catch (e) { p = 'denied'; }
  }
  if (p === 'granted') {
    state.settings.remindOn = 'on';
    if (!state.settings.remindAt) state.settings.remindAt = X40_REMIND_DEFAULT;
    save();
    toast('الإشعارات شغالة — هنفكّرك الساعة ' + x40TimeLabel(state.settings.remindAt));
    x40Tick();
  } else {
    openSheet(sheetHeader('الإشعارات مقفولة', 'التذكير هيظهر جوه التطبيق بدالها') + `
      <div class="card pad"><div class="small" style="line-height:2">
        عشان تسمح بالإشعارات:<br>
        ١. اضغط علامة القفل 🔒 أو (i) جنب لينك التطبيق فوق.<br>
        ٢. اختار «الإشعارات» وخليها «سماح».<br>
        ٣. ارجع للتطبيق واضغط «اطلب إذن الإشعارات» تاني.<br><br>
        التذكير بيظهر والتطبيق مفتوح أو في الخلفية. من غير سيرفر مفيش إشعار والتطبيق مقفول خالص،
        وفي الحالة دي هتلاقي تنبيه جوه التطبيق أول ما تفتحه.
      </div></div>
      <div class="sheet-actions"><button class="btn block" data-act="close-sheet">تمام</button></div>`);
  }
  render();
}

function x40ReminderSectionHTML() {
  const s = state.settings;
  const on = s.remindOn === 'on';
  const at = s.remindAt || X40_REMIND_DEFAULT;
  const perm = x40Perm();
  const permTxt = perm === 'granted'
    ? 'الإشعارات مسموحة ✓'
    : perm === 'denied'
      ? 'الإشعارات مقفولة من المتصفح — التذكير هيظهر جوه التطبيق'
      : perm === 'unsupported'
        ? 'جهازك مش بيدعم الإشعارات — التذكير هيظهر جوه التطبيق'
        : 'لسه مطلبش إذن الإشعارات';
  return `<div class="section" data-x40="reminder">
    <div class="section-head"><h2>التذكير اليومي</h2><span class="tiny muted">${on ? 'شغال' : 'مقفول'}</span></div>
    <div class="card pad">
      <button class="setting" data-act="x40-remind-toggle">
        <span class="ic">${ic('bell')}</span>
        <span class="tx"><span class="t1">فكّرني أسجّل مصاريفي</span>
        <span class="t2">${on ? 'إشعار واحد في اليوم الساعة ' + x40TimeLabel(at) : 'مقفول — شغّله عشان يوصلك إشعار واحد كل يوم'}</span></span>
        <span class="arrow" style="${on ? 'color:var(--brand);font-weight:800' : ''}">${on ? '✓' : '←'}</span>
      </button>
      <div class="setting" style="display:block">
        <div class="row" style="gap:12px;margin-bottom:9px">
          <span class="ic">${ic('calendar')}</span>
          <span class="tx"><span class="t1">وقت التذكير</span><span class="t2">${permTxt}</span></span>
        </div>
        <input id="x40remindAt" class="input" type="time" value="${at}" aria-label="وقت التذكير اليومي">
      </div>
      ${perm !== 'granted' ? `<button class="setting" data-act="x40-remind-perm">
        <span class="ic" style="background:var(--warn-soft);color:var(--warn)">${ic('alert')}</span>
        <span class="tx"><span class="t1">اطلب إذن الإشعارات</span>
        <span class="t2">${perm === 'denied' ? 'المتصفح رافض — اسمح بالإشعارات من إعدادات الموقع' : 'اضغط عشان تسمح بالإشعارات'}</span></span>
        <span class="arrow">←</span>
      </button>` : ''}
    </div>
  </div>`;
}

function x40BannerHTML() {
  if (!x40RemindPending()) return '';
  const perm = x40Perm();
  return `<div class="card pad x40-banner" data-x40="banner" style="margin-bottom:12px">
    <div class="row" style="gap:12px;align-items:flex-start">
      <span style="color:var(--brand)">${ic('bell', 'xl')}</span>
      <div class="grow">
        <b class="small">لسه مسجلتش مصاريف النهاردة</b>
        <div class="tiny muted" style="margin-top:3px">${perm === 'granted'
          ? 'إشعار التذكير اتبعت — سجّل مصروف في ثانية.'
          : 'الإشعارات مش مسموحة، فالتذكير ظاهر هنا بدالها.'}</div>
      </div>
    </div>
    <div class="row" style="gap:8px;margin-top:10px">
      <button class="btn grow" data-act="add">${ic('plus')} سجّل مصروف</button>
      <button class="btn ghost" data-act="x40-remind-dismiss" style="padding:10px 14px">بعدين</button>
    </div>
  </div>`;
}

/* ==========================================================================
   3) النسخة الاحتياطية: أسبوعية تلقائية + تنبيه ٧ أيام + استرجاع
   ========================================================================== */
const X40_SNAP_KEY = 'masareefy.snaps.v1';
const X40_SNAP_MAX = 3;
const X40_WEEK = 7 * 86400000;

function x40Snaps() {
  try {
    const a = JSON.parse(localStorage.getItem(X40_SNAP_KEY) || '[]');
    return Array.isArray(a) ? a.filter((s) => s && s.json) : [];
  } catch (e) { return []; }
}

function x40SnapSave(list) {
  try { localStorage.setItem(X40_SNAP_KEY, JSON.stringify(list)); return true; }
  catch (e) { return false; }
}

function x40Snapshot() {
  try {
    const json = JSON.stringify(state);
    if (json.length > 400000) return false;
    const list = x40Snaps();
    list.unshift({ at: Date.now(), n: (state.tx || []).length, json: json });
    while (list.length > X40_SNAP_MAX) list.pop();
    while (list.length && !x40SnapSave(list)) list.pop();
    if (!list.length) return false;
    state.settings.snapAt = Date.now();
    save();
    return true;
  } catch (e) { return false; }
}

function x40WeeklySnap() {
  try {
    if ((state.tx || []).length < 1) return;
    const last = Number(state.settings.snapAt) || 0;
    if (Date.now() - last < X40_WEEK) return;
    x40Snapshot();
  } catch (e) { /* مش أساسي */ }
}

function x40DateLabel(ts) {
  try {
    const d = new Date(Number(ts));
    const days = Math.floor((Date.now() - d.getTime()) / 86400000);
    const date = d.getDate() + ' ' + MONTHS_AR[d.getMonth()];
    if (days <= 0) return 'النهاردة ' + date;
    if (days === 1) return 'إمبارح ' + date;
    return date + ' (' + pl(days, 'يوم', 'يومين', 'أيام', 'يوم') + ' فاتوا)';
  } catch (e) { return ''; }
}

function x40BackupAgeDays() {
  const last = Number(state.settings.lastBackupAt) || 0;
  if (!last) return null;
  return Math.floor((Date.now() - last) / 86400000);
}

function x40BackupSectionHTML() {
  const days = x40BackupAgeDays();
  const snaps = x40Snaps();
  const late = days == null || days > 7;
  const status = days == null
    ? 'لسه معملتش نسخة'
    : days <= 0 ? 'آخر نسخة النهاردة'
      : days === 1 ? 'آخر نسخة إمبارح'
        : 'آخر نسخة من ' + pl(days, 'يوم', 'يومين', 'أيام', 'يوم');
  return `<div class="section" data-x40="backup">
    <div class="section-head"><h2>النسخة الاحتياطية</h2><span class="tiny muted">${late ? 'محتاجة تحديث' : 'تمام'}</span></div>
    <div class="card pad">
      <button class="setting" data-act="x40-backup-now">
        <span class="ic">${ic('download')}</span>
        <span class="tx"><span class="t1">اعمل نسخة دلوقتي</span><span class="t2">${esc(status)} · ملف JSON بيتنزّل على جهازك</span></span>
        <span class="arrow">←</span>
      </button>
      ${late ? `<div class="x40-warn">${ic('alert')}<span>${days == null
        ? 'مفيش نسخة احتياطية لسه. لو المتصفح اتمسح، بياناتك هتضيع — خد نسخة.'
        : 'عدّى ' + pl(days, 'يوم', 'يومين', 'أيام', 'يوم') + ' من آخر نسخة. خد نسخة عشان تضمن بياناتك.'}</span></div>` : ''}
      <div class="setting" style="display:block;border-bottom:0;padding-bottom:4px">
        <div class="row" style="gap:12px;margin-bottom:4px">
          <span class="ic">${ic('save')}</span>
          <span class="tx"><span class="t1">نسخ تلقائية على الجهاز</span>
          <span class="t2">نسخة أسبوعية بتتحفظ لوحدها — ${snaps.length ? 'آخرها ' + esc(x40DateLabel(snaps[0].at)) : 'لسه مفيش'}</span></span>
        </div>
        ${snaps.length ? snaps.map((s) => `<div class="x40-snap">
          <div class="grow"><div class="x40-d">${esc(x40DateLabel(s.at))}</div>
          <div class="x40-s">${pl(Number(s.n) || 0, 'عملية', 'عمليتين', 'عمليات', 'عملية')} · ${Math.max(1, Math.round(s.json.length / 1024))} ك.ب</div></div>
          <button class="btn ghost" data-act="x40-restore" data-id="${s.at}">استرجاع</button>
        </div>`).join('') : '<div class="tiny muted" style="padding:4px 0 6px">أول نسخة تلقائية هتتعمل خلال أسبوع من استخدام التطبيق.</div>'}
      </div>
      <button class="setting" data-act="x40-restore-file" style="border-bottom:0">
        <span class="ic">${ic('file')}</span>
        <span class="tx"><span class="t1">استرجاع من ملف</span><span class="t2">اختار ملف JSON سبق صدّرته</span></span>
        <span class="arrow">←</span>
      </button>
    </div>
  </div>`;
}

function x40Restore(id) {
  const snap = x40Snaps().find((s) => String(s.at) === String(id));
  if (!snap) { toast('النسخة مش موجودة'); return; }
  let data = null;
  try { data = JSON.parse(snap.json); } catch (e) { data = null; }
  if (!data || !Array.isArray(data.tx)) { toast('النسخة تالفة'); return; }
  const when = x40DateLabel(snap.at);
  if (!confirm('استرجاع نسخة ' + when + ' فيها ' + data.tx.length + ' عملية؟\nهيتم استبدال بياناتك الحالية.')) return;
  state = { ...defaultState(), ...data, settings: { ...defaultState().settings, ...(data.settings || {}) } };
  state.settings.snapAt = Number(state.settings.snapAt) || Date.now();
  save();
  applyTheme();
  if (typeof closeSheet === 'function') closeSheet();
  render();
  toast('تم استرجاع النسخة');
}

/* ==========================================================================
   4) الحقن في الشاشات
   ========================================================================== */
function x40AfterRender() {
  const root = document.getElementById('view');
  if (!root) return;

  if (view === 'home') {
    const main = root.querySelector('main.page') || root;
    if (!main.querySelector('[data-x40="banner"]')) {
      const html = x40BannerHTML();
      if (html) main.insertAdjacentHTML('afterbegin', html);
    }
  } else if (view === 'settings') {
    if (!root.querySelector('[data-x40="reminder"]')) {
      const secs = Array.from(root.querySelectorAll('.section'));
      let anchor = null;
      for (const s of secs) {
        const h = s.querySelector('h2');
        if (h && h.textContent.trim() === 'التطبيق') { anchor = s; break; }
      }
      const html = x40ReminderSectionHTML() + x40BackupSectionHTML();
      if (anchor) anchor.insertAdjacentHTML('beforebegin', html);
      else {
        const main = root.querySelector('main.page') || root;
        main.insertAdjacentHTML('beforeend', html);
      }
    }
  }
}

function x40Boot() {
  /* المشاركة أول حاجة، عشان الشيت يفتح والمبلغ متعبّي.
     بنعيد الرسم مرتين كمان لأن شاشة الترحيب بتفتح لوحدها في أول استخدام. */
  setTimeout(x40PaintShare, 150);
  setTimeout(() => { if (x40ShareData && !document.querySelector('.x40-share')) x40PaintShare(); }, 700);
  setTimeout(() => { if (x40ShareData && !document.querySelector('.x40-share')) x40PaintShare(); }, 1500);
  window.addEventListener('load', () => setTimeout(() => { if (x40ShareData && !document.querySelector('.x40-share')) x40PaintShare(); }, 60));

  /* تذكير: فحص كل ٣٠ ثانية + أول ما التطبيق يرجع للواجهة */
  setInterval(x40Tick, 30000);
  setTimeout(x40Tick, 2500);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') { x40Tick(); x40WeeklySnap(); }
  });

  /* نسخة أسبوعية تلقائية */
  setTimeout(x40WeeklySnap, 5000);
}

/* ==========================================================================
   5) الستايل والأوامر والإقلاع — DOM بس
   ========================================================================== */
if (typeof document !== 'undefined') {

  (function () {
    if (document.getElementById('x40css')) return;
    const st = document.createElement('style');
    st.id = 'x40css';
    st.textContent = [
      '.x40-share{display:flex;align-items:center;gap:8px;background:var(--brand-soft);color:var(--brand);',
      '  border-radius:12px;padding:8px 11px;font-size:12px;font-weight:700;margin:0 0 10px;line-height:1.35}',
      '.x40-share svg{width:15px;height:15px;flex:none}',
      '.x40-share .x40-t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;',
      '  color:var(--ink-2);font-weight:600}',
      '.x40-banner{border-color:var(--brand-soft)!important;background:linear-gradient(160deg,var(--card) 45%,var(--brand-soft))}',
      '.x40-snap{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--line)}',
      '.x40-snap:last-child{border-bottom:0}',
      '.x40-snap .x40-d{font-size:12.5px;font-weight:700;line-height:1.3}',
      '.x40-snap .x40-s{font-size:11.5px;color:var(--muted);margin-top:1px}',
      '.x40-snap .btn{min-height:44px;padding:8px 12px;font-size:12.5px;flex:none}',
      '.x40-warn{display:flex;align-items:flex-start;gap:8px;background:var(--warn-soft);color:var(--ink);',
      '  border-radius:12px;padding:9px 11px;font-size:12px;font-weight:600;line-height:1.45;margin-top:10px}',
      '.x40-warn svg{width:15px;height:15px;flex:none;color:var(--warn);margin-top:1px}',
      '#x40remindAt{max-width:150px;font-variant-numeric:tabular-nums}',
      '@media (max-width:360px){.x40-snap{flex-wrap:wrap}.x40-snap .btn{width:100%;margin-top:4px}}'
    ].join('');
    document.head.appendChild(st);
  })();

  const x40Render = render;
  render = function () {
    x40Render();
    try { x40AfterRender(); } catch (e) { console.error('x40 render', e); }
  };

  const x40RenderTxSheet = renderTxSheet;
  renderTxSheet = function () {
    x40RenderTxSheet();
    try { x40DecorateSheet(); } catch (e) { console.error('x40 sheet', e); }
  };

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.getAttribute('data-act');
    if (act === 'x40-remind-toggle') {
      e.preventDefault();
      const on = x40RemindOn();
      state.settings.remindOn = on ? 'off' : 'on';
      if (!on && !state.settings.remindAt) state.settings.remindAt = X40_REMIND_DEFAULT;
      save();
      toast(on ? 'التذكير اليومي اتقفل' : 'التذكير شغال — الساعة ' + x40TimeLabel(state.settings.remindAt));
      render();
      if (!on) {
        if (x40Perm() === 'default') x40AskPerm();
        else if (x40Perm() !== 'granted') toast('الإشعارات مش مسموحة — التذكير هيظهر جوه التطبيق');
      }
      return;
    }
    if (act === 'x40-remind-perm') { e.preventDefault(); x40AskPerm(); return; }
    if (act === 'x40-remind-dismiss') {
      e.preventDefault();
      state.settings.remindDismissDay = todayStr();
      save(); render();
      return;
    }
    if (act === 'x40-backup-now') {
      e.preventDefault();
      x40Snapshot();
      exportJSON();
      render();
      return;
    }
    if (act === 'x40-restore') { e.preventDefault(); x40Restore(el.getAttribute('data-id')); return; }
    if (act === 'x40-restore-file') { e.preventDefault(); importJSON(); return; }
  });

  document.addEventListener('change', (e) => {
    const t = e.target;
    if (!t || t.id !== 'x40remindAt') return;
    const v = String(t.value || '').trim();
    if (!/^\d{2}:\d{2}$/.test(v)) { toast('اختار وقت صحيح'); return; }
    state.settings.remindAt = v;
    if (state.settings.remindOn !== 'on') state.settings.remindOn = 'on';
    state.settings.remindDay = '';
    state.settings.remindDismissDay = '';
    save();
    toast('التذكير هيجيك الساعة ' + x40TimeLabel(v));
    render();
    if (x40Perm() === 'default') x40AskPerm();
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', x40Boot);
  else x40Boot();
}
