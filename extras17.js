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
