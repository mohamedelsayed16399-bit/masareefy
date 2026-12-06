/* ============================================================================
   مصاريفي — جولة 33
   الوضع الليلي: الأزرار الخضراء (var(--brand) = #2BB795 في الليلي) كانت بنص
   أبيض، والنسبة بينهم 2.5:1 — أقل من الحد المقروء (4.5:1). النص الغامق على
   نفس الأخضر الفاتح بيرفع النسبة لـ7:1 تقريبًا من غير ما نغيّر شكل الزرار.
   ========================================================================== */
(function () {
  'use strict';
  const CSS = `
  [data-theme="dark"] .btn:not(.ghost):not(.soft):not(.danger){color:#04241D}
  [data-theme="dark"] .chip[aria-pressed="true"]{color:#04241D}
  [data-theme="dark"] .due-badge{color:#04241D}
  `;
  const st = document.createElement('style');
  st.id = 'extras17-css';
  st.textContent = CSS;
  document.head.appendChild(st);
})();

/* R43: إشعار "فيه نسخة جديدة" لما التطبيق يتحدث وهو مفتوح */
(function () {
  if (window.__X27) return; window.__X27 = 1;
  if (!('serviceWorker' in navigator)) return;
  var hadController = !!navigator.serviceWorker.controller;
  var loadedAt = Date.now();
  var changes = 0;
  var shown = false;
  function showUpdate() {
    if (shown) return; shown = true;
    var b = document.createElement('div');
    b.className = 'undo-bar';
    b.id = 'updateBar';
    b.setAttribute('role', 'status');
    var sp = document.createElement('span');
    sp.textContent = 'فيه نسخة جديدة من مصاريفي';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'undo-act';
    btn.textContent = 'تحديث';
    btn.addEventListener('click', function () { try { location.reload(); } catch (e) {} });
    b.appendChild(sp); b.appendChild(btn);
    document.body.appendChild(b);
    requestAnimationFrame(function () { b.classList.add('show'); });
  }
  navigator.serviceWorker.addEventListener('controllerchange', function () {
    changes++;
    if (hadController || changes > 1 || Date.now() - loadedAt > 8000) showUpdate();
  });
  navigator.serviceWorker.getRegistration().then(function (reg) {
    if (!reg) return;
    if (reg.waiting && hadController) showUpdate();
    reg.addEventListener('updatefound', function () {
      var nw = reg.installing;
      if (!nw) return;
      nw.addEventListener('statechange', function () { if (nw.state === 'installed' && hadController) showUpdate(); });
    });
    try { reg.update(); } catch (e) {}
  }).catch(function () {});
})();

/* R45: حالة "مفيش نتائج" أوضح + تكرار أي عملية من شاشة التعديل */
(function () {
  if (window.__X30) return; window.__X30 = 1;
  var css = '#xDupTx{width:100%;min-height:44px;margin:16px 0 0;display:flex;align-items:center;justify-content:center;gap:8px}' +
            '#view .empty .btn[data-act="x-clear-search"]{min-height:44px}';
  var st = document.createElement('style'); st.id = 'extras17-r45'; st.textContent = css; document.head.appendChild(st);

  /* 1) شاشة العمليات: لما البحث ميفلترش حاجة، الزرار الأساسي يبقى "امسح البحث" */
  function emptyFix() {
    try {
      if (typeof view === 'undefined' || view !== 'txns') return;
      var q = (typeof txnFilter !== 'undefined' && txnFilter.q) ? String(txnFilter.q).trim() : '';
      var card = document.querySelector('#view .card .empty');
      if (!card || !q) return;
      var solo0 = document.getElementById('xClearSearch');
      if (solo0) solo0.style.display = 'none';
      if (card.getAttribute('data-q') === q) return;
      card.setAttribute('data-q', q);
      var h3 = card.querySelector('h3'), p = card.querySelector('p');
      var addBtn = card.querySelector('[data-act="add"]');
      if (h3) h3.textContent = 'مفيش نتائج للبحث';
      if (p) p.textContent = 'مفيش عملية فيها "' + q + '". جرّب كلمة تانية أو امسح البحث.';
      if (addBtn && !card.querySelector('[data-act="x-clear-search"]')) {
        var clr = document.createElement('button');
        clr.type = 'button';
        clr.className = 'btn';
        clr.setAttribute('data-act', 'x-clear-search');
        clr.style.minHeight = '44px';
        clr.textContent = 'امسح البحث';
        addBtn.parentNode.insertBefore(clr, addBtn);
        addBtn.className = 'btn soft';
        addBtn.style.marginTop = '10px';
        addBtn.textContent = '+ إضافة عملية';
      }
      var solo = document.getElementById('xClearSearch');
      if (solo) solo.style.display = 'none';
    } catch (e) {}
  }

  /* 2) شاشة تعديل عملية: زرار "كرّرها" يفتح عملية جديدة بنفس البيانات وتاريخ النهاردة */
  function curTx() {
    try {
      if (typeof sheetForm === 'undefined' || !sheetForm || !sheetForm.editing || !sheetForm.id) return null;
      return state.tx.find(function (t) { return t.id === sheetForm.id; }) || null;
    } catch (e) { return null; }
  }
  function injectDup() {
    try {
      var body = document.getElementById('sheetBody');
      if (!body) return;
      var acts = body.querySelector('.sheet-actions');
      var existing = document.getElementById('xDupTx');
      if (!acts) { if (existing) existing.remove(); return; }
      if (!curTx()) { if (existing) existing.remove(); return; }
      if (existing) return;
      var b = document.createElement('button');
      b.type = 'button'; b.id = 'xDupTx'; b.className = 'btn soft';
      b.setAttribute('data-act', 'x-dup-tx');
      b.textContent = 'كرّرها كعملية جديدة';
      acts.parentNode.insertBefore(b, acts);
    } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act="x-dup-tx"]') : null;
    if (!el) return;
    e.preventDefault(); e.stopPropagation();
    var t = curTx(); if (!t) return;
    try {
      sheetForm = {
        editing: false, id: null, type: t.type, cat: t.cat,
        date: (typeof defaultDateForMonth === 'function' ? defaultDateForMonth() : t.date),
        amount: String(t.amount), note: t.note || '', method: t.method || 'cash'
      };
      renderTxSheet();
      if (typeof toast === 'function') toast('نسخة جديدة جاهزة — عدّل اللي تحبه واحفظ');
    } catch (err) {}
  }, true);

  function arm() {
    var host = document.getElementById('view');
    var body = document.getElementById('sheetBody');
    if (!host || !body) { setTimeout(arm, 150); return; }
    new MutationObserver(emptyFix).observe(host, { childList: true, subtree: true });
    new MutationObserver(injectDup).observe(body, { childList: true });
    emptyFix(); injectDup();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arm); else arm();
  window.X30_TEST = { emptyFix: emptyFix, injectDup: injectDup };
})();


/* R47: مقارنة مصروف الشهر بالشهر اللي فات في أعلى الرئيسية */
(function () {
  if (window.__X33) return; window.__X33 = 1;
  function sumMonth(mk, maxDay) {
    var s = 0;
    try {
      state.tx.forEach(function (t) {
        if (t.type !== 'expense' || monthOf(t.date) !== mk) return;
        var d = Number(String(t.date).slice(8, 10)) || 0;
        if (maxDay && d > maxDay) return;
        s += Number(t.amount) || 0;
      });
    } catch (e) {}
    return s;
  }
  function paint() {
    try {
      if (typeof view === 'undefined' || view !== 'home') return;
      var host = document.querySelector('#view .hero-balance');
      if (!host) return;
      var old = document.getElementById('xCmp');
      var cur = monthKey();
      if (typeof month !== 'undefined' && month !== cur) { if (old) old.remove(); return; }
      var prev = addMonths(cur, -1);
      var todayDay = new Date().getDate();
      var a = sumMonth(cur, todayDay);
      var b = sumMonth(prev, todayDay);
      if (!(a > 0) || !(b > 0)) { if (old) old.remove(); return; }
      var pct = Math.round(((a - b) / b) * 100);
      if (Math.abs(pct) < 3) { if (old) old.remove(); return; }
      if (!old) {
        old = document.createElement('div');
        old.id = 'xCmp';
        old.style.cssText = 'margin-top:7px;font-size:12px;font-weight:800;letter-spacing:.1px';
        host.appendChild(old);
      }
      var span = todayDay === 1 ? 'أول يوم' : (todayDay === 2 ? 'أول يومين' : 'أول ' + todayDay + ' أيام');
      old.textContent = (pct < 0 ? '▼ أقل بـ ' : '▲ أكثر بـ ') + Math.abs(pct) + '% من ' + span + ' في ' + monthLabel(prev);
      old.style.color = pct < 0 ? '#9FE9C6' : '#FFD79A';
    } catch (e) {}
  }
  function arm() {
    var host = document.getElementById('view');
    if (!host) { setTimeout(arm, 150); return; }
    new MutationObserver(paint).observe(host, { childList: true });
    paint();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arm); else arm();
  window.X33_TEST = { paint: paint };
})();
