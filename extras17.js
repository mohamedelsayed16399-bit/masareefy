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
