/* ============================================================================
   مصاريفي — جولة 32
   إصلاح: على شاشة 320px الصفحة كلها كانت بتتوسّع لـ348px، فالطرف الشمال (زرار
   الإعدادات وأيقونة المحفظة) كان بيتقص. السبب: كارت "أهدافك" — العمودين 1fr 1fr
   كانوا بيفرضوا عرض أدنى أكبر من الشاشة، وChrome بيوسّع عرض الصفحة عشانهم.
   الحل: نخلي محتوى الكارت يقدر يصغّر ويقص بنقط بدل ما يفرض عرض.
   ========================================================================== */
(function () {
  'use strict';
  const CSS = `
  .goal-mini{min-width:0}
  .goal-mini .row{min-width:0}
  .goal-mini b{min-width:0;flex:1 1 auto;overflow:hidden;text-overflow:ellipsis}
  .goal-mini .tiny{min-width:0;overflow:hidden;text-overflow:ellipsis}
  .page,.page>.section{min-width:0}
  `;
  const st = document.createElement('style');
  st.id = 'extras16-css';
  st.textContent = CSS;
  document.head.appendChild(st);
})();
