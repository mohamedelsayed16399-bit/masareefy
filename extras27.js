/* R54 — مصاريفي: كيبورد أرقام لخانات المبالغ، التوستات مش بتغطي الشيت، مفيش سكرول أفقي بأي حجم خط، وزر نسخ ملخص الشهر كنص */
(function () {
  if (window.__x54) return; window.__x54 = 1;

  var css = [
    '.x54-copy{width:100%;min-height:44px;margin-top:10px}',
    '#view,#view .page{max-width:100%;overflow-x:clip}',
    '#view .card,#view .section{min-width:0}',
    '#view .row,#view .section-head{flex-wrap:wrap;row-gap:4px}',
    '#view .row>*{min-width:0}',
    '.x53-same .row b,.x53-same .row span{white-space:nowrap}'
  ].join('');
  var st = document.createElement('style');
  st.id = 'extras27-r54';
  st.textContent = css;
  document.head.appendChild(st);

  /* 1) خانات المبالغ كانت type=text → على الموبايل بتفتح كيبورد حروف. بنخليها كيبورد أرقام */
  function numericInputs() {
    var scope = document.querySelectorAll('.sheet input, .sheet textarea');
    for (var i = 0; i < scope.length; i++) {
      var el = scope[i];
      if (el.type === 'file' || el.type === 'date' || el.type === 'checkbox') continue;
      if (el.getAttribute('inputmode')) continue;
      var ph = (el.getAttribute('placeholder') || '').trim();
      var hint = (el.getAttribute('aria-label') || '') + ' ' + (el.closest('.field') ? el.closest('.field').textContent : '');
      var looksNumeric = ph === '0' || /^\d+$/.test(ph) || /مبلغ|ج\.م|سعر|قيمة|الهدف|الرصيد|الدخل/.test(hint);
      if (looksNumeric) el.setAttribute('inputmode', 'decimal');
    }
  }

  /* 2) التوستات العادية ما تظهرش فوق شيت مفتوح (كانت بتغطي زرار الحفظ) */
  var _toast = toast;
  var queue = [];
  function sheetOpen() {
    var s = document.getElementById('sheet');
    return !!(s && !s.hidden);
  }
  toast = function (msg) {
    if (sheetOpen()) {
      queue.push(String(msg));
      if (queue.length > 2) queue.shift();
      return;
    }
    return _toast(msg);
  };
  setInterval(function () {
    if (!queue.length || sheetOpen()) return;
    _toast(queue.shift());
  }, 500);

  /* 3) زر نسخ ملخص الشهر كنص جاهز للمشاركة */
  var APP_LINK = 'https://mohamedelsayed16399-bit.github.io/masareefy/';
  function summaryText() {
    try {
      var mk = (typeof month !== 'undefined' && month) ? month : monthKey(); /* x57: الشهر المعروض */
      var inc = 0, exp = 0, byCat = {};
      for (var i = 0; i < state.tx.length; i++) {
        var t = state.tx[i];
        if (monthOf(t.date) !== mk) continue;
        var a = Number(t.amount) || 0;
        if (t.type === 'income') inc += a;
        else {
          exp += a;
          var n = '';
          try { n = catOf(t).name; } catch (e) { n = 'أخرى'; }
          byCat[n] = (byCat[n] || 0) + a;
        }
      }
      var top = Object.keys(byCat).sort(function (a, b) { return byCat[b] - byCat[a]; }).slice(0, 3);
      if (!state.tx.length || (exp === 0 && inc === 0)) {
        return 'مصاريفي في ' + monthLabel(mk) + '\n\nلسه مسجلتش أي مصروف الشهر ده.\n\nالتطبيق اللي بستخدمه: ' + APP_LINK;
      }
      /* مقارنة بالشهر اللي فات */
      var prevKey = addMonths(mk, -1);
      var prevExp = 0;
      for (var j = 0; j < state.tx.length; j++) {
        var tj = state.tx[j];
        if (tj.type !== 'expense') continue;
        if (monthOf(tj.date) !== prevKey) continue;
        prevExp += Number(tj.amount) || 0;
      }
      var pctP = function (v) { return Math.round(Number(v) || 0) + '%'; };
      var lines = ['مصاريفي في ' + monthLabel(mk), ''];
      if (inc > 0) lines.push('صرفت ' + money(exp) + ' من دخل ' + money(inc) + '، وفاضل ' + money(inc - exp) + '.');
      else lines.push('صرفت ' + money(exp) + ' الشهر ده.');
      if (top.length) {
        lines.push('', 'أكبر ' + pl(top.length, 'بند', 'بندين', 'بنود', 'بند') + ' من المصروف:');
        for (var k = 0; k < top.length; k++) {
          var v = byCat[top[k]];
          lines.push((k + 1) + ') ' + top[k] + ' — ' + money(v) + ' (' + pctP((v / exp) * 100) + ')');
        }
      }
      if (prevExp > 0 && exp > 0) {
        var diff = ((exp - prevExp) / prevExp) * 100;
        var dTxt;
        if (exp === prevExp) dTxt = 'زي ' + monthLabel(prevKey) + ' بالظبط';
        else if (Math.abs(diff) < 0.5) dTxt = 'زي ' + monthLabel(prevKey) + ' تقريبًا';
        else if (diff > 0) dTxt = 'أكتر بـ ' + pctP(Math.abs(diff)) + ' من ' + monthLabel(prevKey);
        else dTxt = 'أقل بـ ' + pctP(Math.abs(diff)) + ' من ' + monthLabel(prevKey);
        lines.push('', dTxt + ' (كان ' + money(prevExp) + ').');
      } else if (exp > 0) {
        lines.push('', 'مفيش بيانات لشهر ' + monthLabel(prevKey) + ' أقارن بيها.');
      }
      lines.push('', 'التطبيق اللي بستخدمه: ' + APP_LINK);
      return lines.join('\n');
    } catch (e) { return ''; }
  }
  function copyText(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(txt);
    return new Promise(function (res, rej) {
      try {
        var ta = document.createElement('textarea');
        ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); res();
      } catch (e) { rej(e); }
    });
  }
  /* لو النسخ فشل (متصفح منع الكليبورد) — نعرض النص في شيت يتحدد كله */
  function showSummaryFallback(txt) {
    try {
      var enc = encodeURIComponent(txt);
      var waOk = enc.length <= 3000;
      openSheet(sheetHeader('ملخص الشهر', 'انسخ النص ده يدوي') +
        '<textarea id="x54ta" class="input" rows="8" style="height:auto;min-height:180px;line-height:1.7;text-align:right" readonly></textarea>' +
        '<div id="x69foot" style="position:sticky;bottom:0;background:var(--bg-2,#f7f7f7);padding-top:8px;padding-bottom:6px">' +
        '<div id="x68hint" class="tiny" style="margin-bottom:6px;color:var(--accent,#0a7);line-height:1.4;visibility:hidden">مرّر لتحت تشوف الباقي</div>' +
        (waOk ? '<a class="btn" id="x69wa" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:center;width:100%;min-height:44px;text-decoration:none" href="https://wa.me/?text=' + enc + '">ابعتها على واتساب</a>' : '') +
        '<button class="btn ghost" id="x68sel" style="width:100%;min-height:44px;margin-top:8px">تحديد النص كله</button>' +
        '</div>',
        { onOpen: function (sheet) {
            var ta = sheet.querySelector('#x54ta');
            if (!ta) return;
            ta.value = txt;
            ta.style.boxShadow = 'inset 0 -22px 14px -14px rgba(0,0,0,.6)';
            var foot = sheet.querySelector('#x69foot');
            function fit() {
              try {
                ta.style.height = 'auto';
                var need = ta.scrollHeight + 2;
                var top = ta.getBoundingClientRect().top;
                var sh = sheet.getBoundingClientRect();
                var footH = foot ? foot.getBoundingClientRect().height : 120;
                ta.style.height = Math.max(150, Math.round(need)) + 'px';
                var tb = ta.getBoundingClientRect().bottom, ft = foot ? foot.getBoundingClientRect().top : 0;
                if (foot && tb > ft - 4) ta.style.height = Math.max(150, Math.round(need - (tb - ft + 4))) + 'px';
              } catch (e) { }
            }
            var sb = sheet.querySelector('#x68sel');
            if (sb) sb.addEventListener('click', function () { try { ta.focus(); ta.setSelectionRange(0, ta.value.length); } catch (e) { } });
            var hint = sheet.querySelector('#x68hint');
            function chk() { if (!hint) return; var more = ta.scrollHeight > ta.clientHeight + 4 && ta.scrollTop + ta.clientHeight < ta.scrollHeight - 4; hint.style.visibility = more ? 'visible' : 'hidden'; }
            ta.addEventListener('scroll', chk);
            fit();
            setTimeout(function () { fit(); chk(); }, 150);
            setTimeout(function () {
              try { ta.scrollTop = 0; ta.scrollLeft = 0; } catch (e) { }
              requestAnimationFrame(function () { try { fit(); chk(); ta.scrollTop = 0; ta.scrollLeft = 0; } catch (e) { } });
            }, 80);
          } });
    } catch (e) { }
  }
  try { window.__x54fb = showSummaryFallback; } catch (e) { }
  function copyCard() {
    try {
      if (typeof view === 'undefined' || view !== 'reports') return;
      var page = document.querySelector('#view .page');
      if (!page) return;
      var box = document.getElementById('x54-copy');
      if (!box) {
        box = document.createElement('section');
        box.className = 'section';
        box.id = 'x54-copy';
        var anchor = document.getElementById('x53-same');
        if (anchor && anchor.parentNode === page) page.insertBefore(box, anchor.nextSibling);
        else page.appendChild(box);
      }
      box.innerHTML = '<div class="card pad"><div class="tiny muted" style="margin-bottom:8px">ملخص الشهر كنص جاهز للواتساب أو أي مكان</div>' +
        '<button class="btn ghost x54-copy" data-act="x54-copy">انسخ ملخص ' + monthLabel((typeof month !== 'undefined' && month) ? month : monthKey()) + '</button></div>';
    } catch (e) {}
  }

  /* فيتشر: نسخ أرقام البنود كنص جاهز للمشاركة */
  function catsText() {
    try {
      if (typeof state === 'undefined' || typeof EXPENSE_CATS === 'undefined') return '';
      var key = (typeof month !== 'undefined' && month) ? month : monthKey();
      var lines = ['أرقام بنود ' + monthLabel(key)];
      var tot = 0, totB = 0, n = 0;
      for (var i = 0; i < EXPENSE_CATS.length; i++) {
        var c = EXPENSE_CATS[i];
        var sp = 0;
        for (var j = 0; j < state.tx.length; j++) {
          var t = state.tx[j];
          if (t.type === 'expense' && t.cat === c.id && String(t.date).slice(0, 7) === key) sp += t.amount;
        }
        var b = (state.budgets && state.budgets[c.id]) || 0;
        if (sp <= 0 && b <= 0) continue;
        n++;
        tot += sp; totB += b;
        var line = c.name + ': صرفت ' + money(sp);
        if (b > 0) line += ' من ' + money(b) + ' — فاضل ' + money(Math.max(b - sp, 0));
        lines.push(line);
      }
      if (!n) return '';
      lines.push('', 'الإجمالي: ' + money(tot) + (totB > 0 ? ' من ' + money(totB) : ''));
      lines.push('', 'التطبيق اللي بستخدمه: ' + APP_LINK);
      return lines.join('\n');
    } catch (e) { return ''; }
  }
  function catsCard() {
    try {
      if (typeof view === 'undefined' || view !== 'budget') return;
      var page = document.querySelector('#view .page');
      if (!page) return;
      if (document.getElementById('x71-cats')) return;
      if (!catsText()) return;
      var box = document.createElement('section');
      box.className = 'section';
      box.id = 'x71-cats';
      box.innerHTML = '<div class="card pad"><div class="tiny muted" style="margin-bottom:8px">أرقام البنود كنص جاهز للواتساب</div>' +
        '<button class="btn ghost" style="width:100%;min-height:44px" data-act="x71-copycats">انسخ أرقام البنود</button></div>';
      page.appendChild(box);
    } catch (e) { }
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-act="x71-copycats"]') : null;
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var txt = catsText();
    if (!txt) { _toast('مفيش أرقام بنود الشهر ده'); return; }
    copyText(txt).then(function () { _toast('اتنسخ — الصقه في أي مكان'); }, function () {
      _toast('مقدرتش أنسخ تلقائي — النص جوه الشيت');
      showSummaryFallback(txt);
    });
  }, true);

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-act="x54-copy"]') : null;
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var txt = summaryText();
    copyText(txt).then(function () { _toast('اتنسخ — الصقه في أي مكان'); }, function () {
      _toast('مقدرتش أنسخ تلقائي — النص جوه الشيت');
      showSummaryFallback(txt);
    });
  }, true);

  var pending = false;
  function refresh() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      try { copyCard(); } catch (e) {}
      try { catsCard(); } catch (e) {}
      try { numericInputs(); } catch (e) {}
    });
  }
  refresh();
  try {
    new MutationObserver(refresh).observe(document.getElementById('view') || document.body, { childList: true, subtree: true });
    new MutationObserver(refresh).observe(document.getElementById('sheet') || document.body, { childList: true, subtree: true });
  } catch (e) {}
})();
