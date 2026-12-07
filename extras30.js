/* R57 — مصاريفي: أرقام الهيرو ما تطلعش أرقام فلكية، وكارت «قبل ما تشتري» */
(function () {
  if (window.__x57) return; window.__x57 = 1;

  var css = [
    '.x57-can input{flex:1;min-width:0;min-height:46px;font-size:16px}',
    '.x57-can .x57-out{margin-top:10px;font-size:12.5px;line-height:1.7}',
    '.x57-can .x57-verdict{display:inline-flex;align-items:center;gap:6px;font-weight:800;border-radius:99px;padding:6px 11px;margin-bottom:8px;font-size:12.5px}',
    '.x57-ok{background:var(--ok-soft,rgba(16,185,129,.14));color:var(--ok,#0f9d6e)}',
    '.x57-warn{background:var(--warn-soft,rgba(245,158,11,.16));color:#a06005}',
    '.x57-bad{background:var(--danger-soft,rgba(239,68,68,.14));color:var(--danger,#dc2626)}',
    '.x57-can .x57-line{display:flex;justify-content:space-between;gap:10px}',
    '.x57-can .x57-line b{white-space:nowrap}'
  ].join('');
  var st = document.createElement('style');
  st.id = 'extras30-r57';
  st.textContent = css;
  document.head.appendChild(st);

  function n(x) { return Number(x) || 0; }

  /* 1) الهيرو: نسبة «أكثر بـ 69120%» وشريط «999٪ مستخدم» كانوا بيبانوا كأن التطبيق باظ */
  function saneHero() {
    try {
      var leaves = document.querySelectorAll('.hero div, .hero span, .hero b, .hero small');
      for (var j = 0; j < leaves.length; j++) {
        var el = leaves[j];
        if (el.children.length) continue;
        var t = el.textContent || '';
        var m = t.match(/(أكثر|أكتر|أقل)\s*بـ\s*([\d,]+)\s*[%٪]/);
        if (!m) continue;
        var v = Number(m[2].replace(/,/g, ''));
        if (v > 300) {
          var word = m[1].indexOf('أقل') === 0 ? 'أقل بكتير' : 'أعلى بكتير';
          el.textContent = t.replace(m[0], word);
        }
      }
      var meta = document.querySelector('.hero-progress .meta');
      if (meta) {
        var spans = meta.querySelectorAll('span');
        for (var i = 0; i < spans.length; i++) {
          var mm = (spans[i].textContent || '').match(/^([\d,]+)\s*[%٪]\s*مستخدم$/);
          if (mm && Number(mm[1].replace(/,/g, '')) > 100) spans[i].textContent = 'أكتر من الدخل';
        }
      }
    } catch (e) {}
  }

  /* 2) قبل ما تشتري: اكتب المبلغ وشوف هيأثر على مصروف اليوم والشهر */
  var lastAmt = '';
  function calc() {
    try {
      var mk = (typeof month !== 'undefined' && month) ? month : monthKey();
      var expMonth = 0;
      (state.tx || []).forEach(function (t) {
        if (t.type === 'income') return;
        if (monthOf(t.date) === mk) expMonth += n(t.amount);
      });
      var limit = 0;
      try { limit = n(budgetTotalFor(mk)); } catch (e) { limit = 0; }
      if (!limit) { try { limit = n(state.settings && state.settings.income); } catch (e) {} }
      var remain = limit - expMonth;
      var today = new Date();
      var isCur = mk === monthKey(today);
      var dayNow = isCur ? today.getDate() : daysInMonth(mk);
      var daysLeft = Math.max(daysInMonth(mk) - dayNow, 1);
      var daily = remain > 0 ? remain / daysLeft : 0;
      return { mk: mk, limit: limit, remain: remain, daysLeft: daysLeft, daily: daily, isCur: isCur };
    } catch (e) { return null; }
  }

  function renderOut() {
    var box = document.getElementById('x57-out');
    if (!box) return;
    var amt = n(String(lastAmt).replace(/,/g, ''));
    if (!lastAmt || !amt) {
      box.innerHTML = '<span class="tiny muted">اكتب مبلغ وهقولك هيأثر إزاي على مصروف اليوم والباقي من الشهر.</span>';
      return;
    }
    var c = calc();
    if (!c) { box.innerHTML = ''; return; }
    var afterMonth = c.remain - amt;
    var afterDaily = c.daily - amt;
    var cls = 'x57-ok', verdict = 'تقدر تصرفها';
    if (afterMonth < 0) { cls = 'x57-bad'; verdict = 'أكبر من المتبقي في الشهر'; }
    else if (afterDaily < 0) { cls = 'x57-warn'; verdict = 'هتعدّي مصروف اليوم'; }
    box.innerHTML =
      '<div class="x57-verdict ' + cls + '">' + verdict + '</div>' +
      '<div class="x57-line"><span class="muted">فاضل من الشهر بعد الصرف</span><b>' + money(afterMonth) + '</b></div>' +
      '<div class="x57-line"><span class="muted">مصروف اليوم المتاح (' + pl(c.daysLeft, 'يوم باقي', 'يومين باقيين', 'أيام باقية', 'يوم باقي') + ')</span><b>' + money(c.daily) + '</b></div>' +
      '<div class="x57-line"><span class="muted">بعد الصرف فاضل لليوم</span><b>' + money(afterDaily) + '</b></div>';
  }

  function injectCard() {
    try {
      if (typeof view === 'undefined' || view !== 'home') return;
      var page = document.querySelector('#view .page');
      if (!page) return;
      var card = document.getElementById('x57-can');
      if (!card) {
        card = document.createElement('section');
        card.className = 'section';
        card.id = 'x57-can';
        card.innerHTML =
          '<div class="section-head"><h2>قبل ما تشتري</h2><span class="tiny muted">شوف تأثير المبلغ قبل ما تصرفه</span></div>' +
          '<div class="card pad x57-can">' +
            '<div class="row" style="gap:8px">' +
              '<input id="x57-amt" class="input" type="text" inputmode="decimal" placeholder="اكتب المبلغ" autocomplete="off">' +
              '<button class="btn ghost" data-act="x57-clear" aria-label="مسح">مسح</button>' +
            '</div>' +
            '<div id="x57-out" class="x57-out"></div>' +
          '</div>';
        var anchor = null;
        var els = page.querySelectorAll('*');
        for (var i = 0; i < els.length; i++) {
          if (els[i].children.length === 0 && /مصروف اليوم المتاح/.test(els[i].textContent || '')) { anchor = els[i]; break; }
        }
        var sec = anchor ? (anchor.closest('.section') || anchor.closest('.card') || null) : null;
        if (sec && sec.parentNode) sec.parentNode.insertBefore(card, sec.nextSibling);
        else page.insertBefore(card, page.children[1] || null);
        var inp = document.getElementById('x57-amt');
        if (inp) {
          inp.value = lastAmt;
          inp.addEventListener('input', function () {
            lastAmt = inp.value;
            renderOut();
          });
        }
      }
      renderOut();
    } catch (e) {}
  }

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-act="x57-clear"]') : null;
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    lastAmt = '';
    var inp = document.getElementById('x57-amt');
    if (inp) { inp.value = ''; try { inp.focus(); } catch (err) {} }
    renderOut();
  }, true);

  var pending = false;
  function refresh() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      try { saneHero(); } catch (e) {}
      try { injectCard(); } catch (e) {}
    });
  }
  refresh();
  try { new MutationObserver(refresh).observe(document.getElementById('view') || document.body, { childList: true, subtree: true }); } catch (e) {}
})();
