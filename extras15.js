/* ============================================================================
   مصاريفي — جولة 30
   1) إضافة سريعة: الشاشة تفتح على خانة المبلغ والكيبورد جاهز، وزر الحفظ ثابت
      تحت على طول، والبند متوقّع من آخر ٣ عمليات.
   2) نسخة احتياطية تلقائية كل أسبوع + تحذير لو عدّى ٧ أيام من غير نسخة،
      وملف ثابت على الجهاز لو المتصفح بيدعمه.
   3) تنبيه حقيقي بالمصاريف الثابتة يوم الاستحقاق (إشعار من النظام).
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------ ستايل ------------------------------ */
  const CSS = `
  .qc-row{display:flex;gap:6px;flex-wrap:nowrap;margin:0 0 12px;overflow-x:auto;overflow-y:hidden;
    scrollbar-width:none;-webkit-overflow-scrolling:touch;padding-bottom:2px}
  .qc-row::-webkit-scrollbar{display:none}
  .qc-row .qc-chip{flex:0 0 auto}
  /* صورة الفاتورة: سطر صغير بدل بلوك كبير فوق زرار الحفظ */
  #rcptField{margin:2px 0 6px}
  #rcptField label{font-size:11px;margin-bottom:4px}
  #rcptField .btn.soft{width:auto;display:inline-flex;align-items:center;gap:6px;padding:6px 11px;font-size:12px;font-weight:700}
  #rcptField .btn.soft svg{width:14px;height:14px}
  #rcptField .tiny.muted{display:none}
  #rcptField img{width:44px;height:44px}
  .qc-chip{display:inline-flex;align-items:center;gap:5px;background:var(--card-2);border:1.5px solid var(--line);
    border-radius:12px;padding:7px 10px;font-size:12px;font-weight:700;color:var(--ink-2);line-height:1.1}
  .qc-chip svg{width:15px;height:15px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
  .qc-chip.on{border-color:var(--brand);background:var(--brand-soft);color:var(--brand)}
  .qc-chip.alt{color:var(--muted)}
  .qc-meta{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11.5px;color:var(--muted);margin:-4px 0 10px}
  .qa-bar{position:sticky;bottom:0;z-index:4;margin:12px -16px calc(-20px - var(--safe-b));
    padding:10px 16px calc(10px + var(--safe-b));background:var(--card);border-top:1px solid var(--line);
    display:flex;gap:8px;align-items:center}
  .qa-bar .btn{flex:1}
  .qa-bar .qa-sub{display:block;font-size:11px;font-weight:600;opacity:.8;margin-top:2px}
  `;
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);

  /* ------------------------ 1) الإضافة السريعة ------------------------ */
  let qaFocusPending = false;

  function catName(id) {
    const c = (typeof CAT === 'object' && CAT[id]) || null;
    return c ? c.name : 'أخرى';
  }

  // البند المتوقع من آخر ٣ عمليات (الأحدث له وزن أكبر)
  function predictCat(type) {
    const list = (state.tx || [])
      .filter(t => t.type === type && t.cat)
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
      .slice(0, 3);
    if (!list.length) return type === 'income' ? 'salary' : 'food';
    const score = {};
    list.forEach((t, i) => { score[t.cat] = (score[t.cat] || 0) + (3 - i); });
    let best = list[0].cat, bs = -1;
    Object.keys(score).forEach(k => { if (score[k] > bs) { bs = score[k]; best = k; } });
    return best;
  }

  // أكثر بنود مستخدمة في آخر ٣٠ يوم، لاقتراح البدائل
  function frequentCats(type, n) {
    const d = new Date(); d.setDate(d.getDate() - 30);
    const since = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const c = {};
    (state.tx || []).forEach(t => { if (t.type === type && t.date >= since && t.cat) c[t.cat] = (c[t.cat] || 0) + 1; });
    return Object.keys(c).sort((a, b) => c[b] - c[a]).slice(0, n);
  }

  function qcChipsHTML(type) {
    const cats = type === 'income' ? INCOME_CATS : EXPENSE_CATS;
    const pred = sheetForm.cat || predictCat(type);
    const alts = frequentCats(type, 6).filter(id => id !== pred).slice(0, 3);
    const chips = [pred].concat(alts).map(id => {
      const c = cats.find(x => x.id === id);
      if (!c) return '';
      const on = sheetForm.cat === id;
      return `<button class="qc-chip ${on ? 'on' : 'alt'}" data-act="set-cat" data-v="${c.id}" aria-pressed="${on}">
        ${ic(c.icon)} ${esc(c.name)}</button>`;
    }).join('');
    return `<div class="qc-row">${chips}
      <button class="qc-chip" data-act="qa-show-cats" style="border-style:dashed">كل البنود (${cats.length})</button>
    </div>`;
  }

  function renderQuickSheet() {
    const f = sheetForm;
    const type = f.type;
    if (!f.cat) f.cat = predictCat(type);
    const last = lastTx();
    const predName = catName(f.cat);
    const methodName = (METHODS.find(m => m.id === f.method) || {}).name || 'كاش';
    const isToday = f.date === todayStr();
    openSheet(`
      ${sheetHeader('عملية جديدة', '')}
      ${!f.editing && last ? `<button class="repeat-chip" data-act="repeat-last">
        <span class="rc-ic">${ic('receipt')}</span>
        <span class="rc-txt">كرر آخر عملية: ${esc(last.note || catOf(last).name)}</span>
        <span class="rc-amt tnum">${num(last.amount)} ج.م</span>
      </button>` : ''}
      <div class="seg" role="group" aria-label="نوع العملية">
        <button class="exp" data-act="set-type" data-v="expense" aria-pressed="${type === 'expense'}">مصروف</button>
        <button class="inc" data-act="set-type" data-v="income" aria-pressed="${type === 'income'}">دخل</button>
      </div>
      <div class="amount-field">
        <input id="fAmount" data-autofocus type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" placeholder="0" value="${esc(f.amount)}" aria-label="المبلغ بالجنيه">
        <span class="cur">ج.م</span>
      </div>
      <div class="hint" id="amtHint" hidden></div>
      <div class="field" style="margin-bottom:6px">
        <label>البند المتوقع</label>
        ${qcChipsHTML(type)}
      </div>
      <div class="qc-meta"><span>${esc(methodName)} · ${isToday ? 'النهاردة' : esc(f.date)}</span><span>تقدر تغيّرهم تحت</span></div>
      <div class="quick-amts" aria-label="مبالغ سريعة">
        ${[25, 50, 100, 200, 500].map(v => `<button data-act="quick-amt" data-v="${v}">${v}</button>`).join('')}
      </div>
      <div id="qaAll" hidden>
        <div class="field">
          <label>كل البنود</label>
          <div class="cat-grid">
            ${(type === 'income' ? INCOME_CATS : EXPENSE_CATS).map(c => `<button class="cat-btn" data-act="set-cat" data-v="${c.id}" aria-pressed="${f.cat === c.id}">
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
      </div>
      <div class="qa-bar sheet-actions">
        <button class="btn" data-act="save-tx">حفظ · ${esc(predName)}<span class="qa-sub">${esc(methodName)} · ${isToday ? 'النهاردة' : esc(f.date)}</span></button>
      </div>
    `);
    bindQuickSheet();
  }

  function bindQuickSheet() {
    const amt = document.getElementById('fAmount');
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
        const hint = document.getElementById('amtHint');
        if (hint) {
          const calc = /[+\-*/×xX÷]/.test(v) ? evalAmount(v) : NaN;
          hint.textContent = isFinite(calc) && calc > 0 ? '= ' + num(Math.round(calc * 100) / 100) + ' ج.م' : '';
          hint.hidden = !hint.textContent;
        }
      });
      amt.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); saveTxFromSheet(); } });
    }
    const dt = document.getElementById('fDate');
    if (dt) dt.addEventListener('change', () => { sheetForm.date = dt.value || todayStr(); });
    if (typeof attachReceiptUI === 'function') { try { attachReceiptUI(); } catch (e) {} }
  }

  const _renderTxSheet = renderTxSheet;
  renderTxSheet = function () {
    if (sheetForm && sheetForm.editing) return _renderTxSheet();
    renderQuickSheet();
  };

  const _openTxSheet = openTxSheet;
  openTxSheet = function (tx, presetDate) {
    qaFocusPending = !tx;
    _openTxSheet(tx, presetDate);
  };

  // تركيز متزامن جوّه نفس ضغطة الإصبع = الكيبورد يفتح على الموبايل
  const _openSheet = openSheet;
  openSheet = function (html, opts) {
    // شاشة الإضافة السريعة بس: منسيبش الفوكس يرجع لخانة المبلغ مع كل إعادة رسم
    if (!qaFocusPending && typeof html === 'string' && html.indexOf('id="fAmount"') !== -1) {
      html = html.replace(/\sdata-autofocus/g, '');
    }
    _openSheet(html, opts);
    if (qaFocusPending) {
      qaFocusPending = false;
      const el = document.querySelector('#sheet [data-autofocus]');
      if (el) { try { el.focus({ preventScroll: true }); } catch (e) { try { el.focus(); } catch (e2) {} } }
    }
  };

  /* --------------------- 2) نسخة احتياطية تلقائية --------------------- */
  const AUTO_DAYS = 7;

  function backupPayload() { return JSON.stringify(state, null, 2); }

  function idbOpen() {
    return new Promise((res, rej) => {
      const r = indexedDB.open('masareefy-fs', 1);
      r.onupgradeneeded = () => { try { r.result.createObjectStore('kv'); } catch (e) {} };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }
  function idbSet(k, v) {
    return idbOpen().then(db => new Promise((res, rej) => {
      const tx = db.transaction('kv', 'readwrite');
      tx.objectStore('kv').put(v, k);
      tx.oncomplete = () => res(true); tx.onerror = () => rej(tx.error);
    }));
  }
  function idbGet(k) {
    return idbOpen().then(db => new Promise((res, rej) => {
      const tx = db.transaction('kv', 'readonly');
      const q = tx.objectStore('kv').get(k);
      q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error);
    }));
  }

  async function writeToHandle(h) {
    const opts = { mode: 'readwrite' };
    if (h.queryPermission) {
      let p = await h.queryPermission(opts);
      if (p !== 'granted') p = await h.requestPermission(opts);
      if (p !== 'granted') return false;
    }
    const w = await h.createWritable();
    await w.write(new Blob([backupPayload()], { type: 'application/json' }));
    await w.close();
    return true;
  }

  async function runAutoBackup(force) {
    if (state.settings.autoBackup === 'off' && !force) return false;
    if ((state.tx || []).length < 5) return false;
    const last = Number(state.settings.lastBackupAt) || 0;
    const today = todayStr();
    if (!force) {
      if (Date.now() - last < AUTO_DAYS * 86400000) return false;
      if (state.settings.autoBackupDay === today) return false;
    }
    state.settings.autoBackupDay = today;
    let ok = false;
    try {
      const h = await idbGet('backupHandle');
      if (h) ok = await writeToHandle(h);
    } catch (e) { ok = false; }
    if (!ok) {
      try { download('masareefy-backup-' + today + '.json', backupPayload(), 'application/json'); ok = true; } catch (e) { ok = false; }
    }
    if (ok) {
      markBackup();
      toast('اتعملت نسخة احتياطية تلقائية على جهازك');
      if (typeof render === 'function') render();
    }
    return ok;
  }

  // التحذير: ٧ أيام بدل ١٤
  backupDue = function () {
    if ((state.tx || []).length < 5) return false;
    if (state.settings.backupSnoozedAt && (Date.now() - Number(state.settings.backupSnoozedAt)) < 86400000) return false;
    return (Date.now() - (Number(state.settings.lastBackupAt) || 0)) > AUTO_DAYS * 86400000;
  };

  function autoBackupRowHTML() {
    const on = state.settings.autoBackup !== 'off';
    const last = Number(state.settings.lastBackupAt) || 0;
    const when = last ? backupAgeLabel() : 'لسه ما اتعملتش';
    return `<button class="setting" data-act="qa-auto-toggle">
      <span class="ic">${ic('save')}</span>
      <span class="tx"><span class="t1">نسخة احتياطية تلقائية — ${on ? 'شغالة' : 'مقفولة'}</span>
      <span class="t2">كل ٧ أيام · ${esc(when)}</span></span>
      <span class="arrow">${on ? '✓' : '←'}</span>
    </button>`;
  }

  /* ------------------ 3) إشعار المصاريف الثابتة ------------------ */
  function fixedDueToday() {
    const day = new Date().getDate();
    return (state.fixed || []).filter(fx =>
      Number(fx.day) === day &&
      !(state.tx || []).some(t => t.fixedId === fx.id && monthOf(t.date) === monthKey())
    );
  }

  async function maybeNotifyFixed() {
    try {
      if (!('Notification' in window) || Notification.permission !== 'granted') return;
      if (state.settings.notifyFixed === 'off') return;
      const due = fixedDueToday();
      if (!due.length) return;
      const key = todayStr();
      if (state.settings.fixedNotifyDay === key) return;
      const total = due.reduce((a, f) => a + (Number(f.amount) || 0), 0);
      const body = due.map(f => f.title).join(' · ') + ' — الإجمالي ' + num(total) + ' ج.م. افتح مصاريفي وسجّلها بضغطة.';
      let shown = false;
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg && reg.showNotification) {
          await reg.showNotification('مستحق عليك النهاردة', { body, tag: 'masareefy-fixed', icon: './icon-192.png', badge: './icon-192.png', dir: 'rtl', lang: 'ar' });
          shown = true;
        }
      }
      if (!shown) { try { new Notification('مستحق عليك النهاردة', { body, icon: './icon-192.png', dir: 'rtl' }); shown = true; } catch (e) {} }
      if (shown) {
        state.settings.fixedNotifyDay = key;
        save();
        if (navigator.setAppBadge) { try { navigator.setAppBadge(due.length); } catch (e) {} }
      }
    } catch (e) { /* الإشعار مش أساسي */ }
  }

  /* ------------------------ أوامر الواجهة ------------------------ */
  window.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.getAttribute('data-act');
    if (act === 'qa-show-cats') {
      e.preventDefault(); e.stopPropagation();
      const box = document.getElementById('qaAll');
      if (box) { box.hidden = !box.hidden; if (!box.hidden) { const a = document.getElementById('fAmount'); if (a) a.blur(); } }
      return;
    }
    if (act === 'qa-auto-toggle') {
      e.preventDefault(); e.stopPropagation();
      const on = state.settings.autoBackup !== 'off';
      state.settings.autoBackup = on ? 'off' : 'on';
      save();
      toast(on ? 'النسخة التلقائية اتقفلت' : 'النسخة التلقائية شغالة — كل ٧ أيام');
      render();
      return;
    }
    if (act === 'qa-pick-file') {
      e.preventDefault(); e.stopPropagation();
      pickBackupFile();
      return;
    }
    if (act === 'qa-notify') {
      e.preventDefault(); e.stopPropagation();
      enableNotifications();
      return;
    }
  }, true);

  async function pickBackupFile() {
    if (!window.showSaveFilePicker) {
      toast('جهازك مش بيدعم الملف الثابت — النسخة التلقائية هتتنزّل في التنزيلات');
      return;
    }
    try {
      const h = await window.showSaveFilePicker({
        suggestedName: 'masareefy-backup.json',
        types: [{ description: 'JSON', accept: { 'application/json': ['.json'] } }]
      });
      await idbSet('backupHandle', h);
      const ok = await writeToHandle(h);
      if (ok) { markBackup(); toast('تم — النسخة هتتحدّث في نفس الملف كل أسبوع'); }
      else toast('محتاج إذن الكتابة على الملف');
      render();
    } catch (e) { /* المستخدم قفل الاختيار */ }
  }

  async function enableNotifications() {
    if (!('Notification' in window)) { toast('جهازك مش بيدعم الإشعارات'); return; }
    let p = Notification.permission;
    if (p === 'default') { try { p = await Notification.requestPermission(); } catch (e) { p = 'denied'; } }
    if (p === 'granted') {
      state.settings.notifyFixed = 'on';
      save();
      toast('التنبيهات شغالة — هنفكّرك يوم استحقاق كل مصروف ثابت');
      maybeNotifyFixed();
    } else {
      toast('الإشعارات مرفوضة من إعدادات المتصفح');
    }
    render();
  }

  /* ------------------------ حقن في الإعدادات ------------------------ */
  const _render = render;
  render = function () {
    _render();
    try {
      const root = document.getElementById('view');
      if (!root) return;
      if (view === 'settings') {
        const card = root.querySelector('.card.pad');
        if (card && !card.querySelector('[data-act="qa-auto-toggle"]')) {
          const notifyOn = ('Notification' in window) && Notification.permission === 'granted' && state.settings.notifyFixed !== 'off';
          const extra = autoBackupRowHTML()
            + (window.showSaveFilePicker ? `<button class="setting" data-act="qa-pick-file"><span class="ic">${ic('file')}</span><span class="tx"><span class="t1">ملف ثابت للنسخة</span><span class="t2">اختار ملف مرة واحدة والتطبيق يحدّثه لوحده</span></span><span class="arrow">←</span></button>` : '')
            + `<button class="setting" data-act="qa-notify"><span class="ic">${ic('calendar')}</span><span class="tx"><span class="t1">تنبيه المصاريف الثابتة</span><span class="t2">${notifyOn ? 'شغال — بيظهر لما تفتح التطبيق يوم الاستحقاق (مش والتطبيق مقفول)' : 'شغّله — الإشعار بيظهر لما تفتح التطبيق يوم الاستحقاق، مش والتطبيق مقفول'}</span></span><span class="arrow">${notifyOn ? '✓' : '←'}</span></button>`;
          card.insertAdjacentHTML('beforeend', extra);
        }
      } else if (view === 'home') {
        const ha = root.querySelector('.hero-actions');
        if (ha && !ha.querySelector('[data-act="share-summary"]')) {
          ha.insertAdjacentHTML('afterbegin', `<button class="icon-btn" data-act="share-summary" aria-label="شارك ملخص الشهر">
            <svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.6l6.8-4.2M8.6 13.4l6.8 4.2"/></svg>
          </button>`);
        }
      }
    } catch (e) { console.error('extras15 render', e); }
  };

  /* --------------------------- التشغيل --------------------------- */
  function boot() {
    try {
      if (navigator.storage && navigator.storage.persisted) {
        navigator.storage.persisted().then(p => { if (!p && navigator.storage.persist) navigator.storage.persist(); }).catch(() => {});
      }
    } catch (e) {}
    setTimeout(() => { runAutoBackup(false); }, 4000);
    setTimeout(() => { maybeNotifyFixed(); }, 2500);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') { runAutoBackup(false); maybeNotifyFixed(); }
    });
  }
  // للتشخيص والاختبار
  window.__qa = { runAutoBackup, maybeNotifyFixed, predictCat, frequentCats, fixedDueToday };

  if (document.readyState === 'complete' || document.readyState === 'interactive') setTimeout(boot, 1200);
  else window.addEventListener('load', () => setTimeout(boot, 800));
})();
