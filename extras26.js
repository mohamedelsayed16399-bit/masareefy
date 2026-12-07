/* R53 — مصاريفي: أزرار الهيدر باينة، الأرقام السالبة بتتقري صح، إخفاء المبالغ بيغطي الشيتات، وكارت «نفس الفترة من الشهر اللي فات» */
(function () {
  if (window.__x53) return; window.__x53 = 1;

  var css = [
    /* أزرار الإعدادات/العين في الشاشات التانية كانت بستايل الهيدر الغامق على خلفية فاتحة */
    '.x52-acts .icon-btn{background:var(--card)!important;color:var(--ink)!important;border:1px solid var(--line)!important;box-shadow:var(--shadow-sm)}',
    '.x53-same .row{padding:3px 0}',
    '.x53-same .note{margin-top:8px;line-height:1.6}',
    'input.x51-blur{filter:blur(6px)}'
  ].join('');
  var st = document.createElement('style');
  st.id = 'extras26-r53';
  st.textContent = css;
  document.head.appendChild(st);

  /* 1) الأرقام السالبة: «15,381-» كانت بتتقري غلط في RTL — علامة LTR بتخلي السالب في مكانه */
  try {
    var _money = money, _num = num;
    money = function (v) {
      var s = _money(v);
      return String(s).replace(/^(\s*)-/, '$1\u200E-');
    };
    num = function (v) {
      var s = _num(v);
      return String(s).replace(/^(\s*)-/, '$1\u200E-');
    };
  } catch (e) {}

  /* 2) إخفاء المبالغ كان بيغطي #view بس — الشيتات (إضافة/تعديل/محافظ) كانت بتفضح الأرقام */
  function privOn() { return document.documentElement.classList.contains('x51-priv'); }
  function blurSheets() {
    var on = privOn();
    var sheets = document.querySelectorAll('.sheet, .modal, [class*="sheet-"]');
    for (var s = 0; s < sheets.length; s++) {
      var sh = sheets[s];
      if (!on) {
        var ws = sh.querySelectorAll('span.x53-w');
        for (var i = 0; i < ws.length; i++) {
          if (ws[i].parentNode) ws[i].parentNode.replaceChild(document.createTextNode(ws[i].textContent), ws[i]);
        }
        var ins0 = sh.querySelectorAll('input');
        for (var q = 0; q < ins0.length; q++) ins0[q].classList.remove('x51-blur');
        continue;
      }
      var ins = sh.querySelectorAll('input');
      for (var q2 = 0; q2 < ins.length; q2++) {
        if (ins[q2].value) ins[q2].classList.add('x51-blur');
      }
      var els = sh.querySelectorAll('*');
      for (var k = 0; k < els.length; k++) {
        var el = els[k];
        if (el.classList.contains('x53-w')) continue;
        var kids = Array.prototype.slice.call(el.childNodes);
        for (var n = 0; n < kids.length; n++) {
          var node = kids[n];
          if (node.nodeType !== 3) continue;
          var val = node.nodeValue || '';
          if (!/\d/.test(val) || !val.trim()) continue;
          var sp = document.createElement('span');
          sp.className = 'x51-blur x53-w';
          sp.textContent = val;
          el.replaceChild(sp, node);
        }
      }
    }
  }

  /* 3) كارت «نفس الفترة من الشهر اللي فات» في التقارير */
  function samePeriodCard() {
    try {
      if (typeof view === 'undefined' || view !== 'reports') return;
      var page = document.querySelector('#view .page');
      if (!page) return;
      var cur = (typeof month !== 'undefined' && month) ? month : monthKey(); /* x57: اتبع الشهر المعروض */
      var p = cur.split('-').map(Number);
      var prev = (p[1] === 1 ? (p[0] - 1) + '-12' : p[0] + '-' + String(p[1] - 1).padStart(2, '0'));
      var now = new Date();
      var isCur = now.getFullYear() === p[0] && now.getMonth() + 1 === p[1];
      var dayLimit = isCur ? now.getDate() : daysInMonth(cur);
      var prevLimit = Math.min(dayLimit, daysInMonth(prev));
      var a = 0, b = 0;
      for (var i = 0; i < state.tx.length; i++) {
        var t = state.tx[i];
        if (t.type === 'income') continue;
        var d = Number(String(t.date).slice(8, 10));
        if (monthOf(t.date) === cur && d <= dayLimit) a += Number(t.amount) || 0;
        else if (monthOf(t.date) === prev && d <= prevLimit) b += Number(t.amount) || 0;
      }
      var card = document.getElementById('x53-same');
      if (!card) {
        card = document.createElement('section');
        card.className = 'section';
        card.id = 'x53-same';
        var anchor = null, kids = page.children;
        for (var k = 0; k < kids.length; k++) {
          if (/قارن شهرين/.test(kids[k].textContent || '')) { anchor = kids[k]; break; }
        }
        if (anchor && anchor.parentNode === page) page.insertBefore(card, anchor.nextSibling);
        else page.insertBefore(card, page.children[1] || null);
      }
      var diffLine = '';
      if (b > 0) {
        var d2 = Math.round(((a - b) / b) * 100);
        diffLine = d2 < 0
          ? 'صرفت أقل بـ ' + pct(Math.abs(d2)) + ' من نفس الفترة الشهر اللي فات.'
          : (d2 > 0 ? 'صرفت أكتر بـ ' + pct(d2) + ' من نفس الفترة الشهر اللي فات.' : 'نفس صرف الشهر اللي فات تقريبًا.');
      } else if (a > 0) {
        diffLine = 'الشهر اللي فات مكانش فيه صرف في الفترة دي.';
      } else {
        diffLine = 'مفيش صرف متسجل في الفترة دي من الشهرين.';
      }
      card.innerHTML = '<div class="section-head"><h2 style="font-size:16px">نفس الفترة من الشهر اللي فات</h2>' +
        '<span class="tiny muted">أول ' + pl(dayLimit, 'يوم', 'يومين', 'أيام', 'يوم') + '</span></div>' +
        '<div class="card pad x53-same">' +
        '<div class="row" style="justify-content:space-between"><span class="tiny muted">' + monthLabel(cur) + ' (أول ' + pl(dayLimit, 'يوم', 'يومين', 'أيام', 'يوم') + ')</span><b class="danger">' + money(a) + '</b></div>' +
        '<div class="row" style="justify-content:space-between"><span class="tiny muted">' + monthLabel(prev) + ' (أول ' + pl(prevLimit, 'يوم', 'يومين', 'أيام', 'يوم') + ')</span><b>' + money(b) + '</b></div>' +
        '<div class="tiny muted note">' + diffLine + '</div>' +
        '</div>';
    } catch (e) {}
  }

  var pending = false;
  function refresh() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      try { samePeriodCard(); } catch (e) {}
      try { blurSheets(); } catch (e) {}
    });
  }

  refresh();
  try {
    new MutationObserver(refresh).observe(document.body, { childList: true, subtree: true });
    new MutationObserver(refresh).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  } catch (e) {}
})();
