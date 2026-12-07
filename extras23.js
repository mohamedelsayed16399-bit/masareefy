/* R50 — مصاريفي: الكسور العشرية بتظهر صح، سطر ميزانية الرئيسية بقى مقروء، صفوف البنود اتظبطت، وكارت «أيام الأسبوع» */
(function () {
  if (window.__x50) return; window.__x50 = 1;

  /* 1) الأرقام اللي فيها كسور كانت بتتقرّب لعدد صحيح فوق 1000 (1,234.5 كانت تطلع 1,235) */
  try {
    num = function (n) { return nf2.format(Number(n) || 0); };
  } catch (e) {}

  var css = [
    '.x50-share{display:inline-flex;align-items:center;white-space:nowrap;font-size:10.5px;font-weight:700;padding:2px 7px;border-radius:9px;background:var(--bg-2);color:var(--ink-2)}',
    '.x50-cat .l1{gap:6px}',
    '.x50-cat .l2>span:first-child{white-space:normal!important;line-height:1.6}',
    '.x50-cat .l2>span>span{white-space:nowrap!important}',
    '.x50-wk{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;align-items:end;margin-top:12px}',
    '.x50-wk .d{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:6px;min-width:0;min-height:92px}',
    '.x50-wk .d i{display:block;width:100%;max-width:24px;border-radius:6px;background:rgba(14,124,102,.26)}',
    '.x50-wk .d.top i{background:var(--brand)}',
    '.x50-wk .d b{font-size:10px;font-weight:700;opacity:.6;white-space:nowrap}',
    '.x50-wk .d.top b{opacity:1;color:var(--brand)}',
    '[data-theme="dark"] .x50-wk .d i{background:rgba(20,200,150,.30)}'
  ].join('');
  var st = document.createElement('style');
  st.id = 'extras23-r50';
  st.textContent = css;
  document.head.appendChild(st);

  /* 2) سطر ميزانية الرئيسية «320 / 400» كان بيتقري مقلوب في RTL → «320 من 400» */
  function fixRatio() {
    var els = document.querySelectorAll('#view .small.muted.tnum');
    for (var i = 0; i < els.length; i++) {
      var t = (els[i].textContent || '').trim();
      var m = t.match(/^([\d,\.]+)\s*\/\s*([\d,\.]+)$/);
      if (!m) continue;
      els[i].textContent = m[1] + ' من ' + m[2];
    }
  }

  /* 3) صفوف البنود: النسبة تبقى شريحة جنب اسم البند، والسطر التاني ما يتقطّعش ٣ سطور */
  function fixCatRows() {
    var rows = document.querySelectorAll('#view .cat-row');
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (!r.classList.contains('x50-cat')) r.classList.add('x50-cat');
      var l2 = r.querySelector('.l2'), l1 = r.querySelector('.l1');
      if (!l2 || !l1) continue;
      var share = l2.lastElementChild;
      var nameSpan = l1.firstElementChild;
      if (share && share !== l2.firstElementChild && nameSpan && !r.getAttribute('data-x50')) {
        var txt = (share.textContent || '').trim();
        var pm = txt.match(/(\d+)\s*٪/);
        if (pm && txt.indexOf('من المصروف') > -1) {
          nameSpan.textContent = (nameSpan.textContent || '').trim() + ' · ' + pm[1] + '٪';
          share.parentNode.removeChild(share);
          r.setAttribute('data-x50', '1');
        }
      }
      var inner = l2.querySelectorAll('span');
      for (var j = 0; j < inner.length; j++) {
        var s = inner[j], tt = s.textContent || '';
        if (s.children.length) continue;
        if (tt.indexOf('عن الشهر الماضي') > -1) s.textContent = tt.replace('عن الشهر الماضي', 'عن السابق');
        else if (tt.indexOf('من حد ') > -1) s.textContent = tt.replace('من حد ', 'حد ');
        else if (tt.indexOf('عدّيت حد ') > -1) s.textContent = tt.replace('عدّيت حد ', 'عدّيت الحد ');
      }
    }
  }

  /* 4) ميزة جديدة: كارت «أيام الأسبوع» — متوسط صرفك في كل يوم */
  var DAY_ORDER = [6, 0, 1, 2, 3, 4, 5];
  function weekStats() {
    var sums = [0, 0, 0, 0, 0, 0, 0], occ = [0, 0, 0, 0, 0, 0, 0];
    var start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - 83);
    for (var d = 0; d < 84; d++) {
      var dt = new Date(start.getTime());
      dt.setDate(start.getDate() + d);
      occ[dt.getDay()]++;
    }
    var startStr = todayStr(start);
    (state.tx || []).forEach(function (t) {
      if (t.type !== 'expense') return;
      if (String(t.date) < startStr) return;
      var w = parseDate(t.date).getDay();
      if (!(w >= 0 && w <= 6)) return;
      sums[w] += Number(t.amount) || 0;
    });
    var avgs = sums.map(function (s, i) { return occ[i] ? s / occ[i] : 0; });
    return { avgs: avgs, total: sums.reduce(function (a, b) { return a + b; }, 0) };
  }

  function buildWeekCard() {
    if (typeof view === 'undefined' || view !== 'reports') return;
    var root = document.getElementById('view');
    if (!root || document.getElementById('x50-week')) return;
    var w = weekStats();
    if (!w.total) return;
    var max = Math.max.apply(null, w.avgs.concat([1]));
    var topIdx = w.avgs.indexOf(max);
    var minIdx = -1, minVal = Infinity;
    for (var i = 0; i < 7; i++) {
      if (w.avgs[i] > 0 && w.avgs[i] < minVal) { minVal = w.avgs[i]; minIdx = i; }
    }
    var bars = DAY_ORDER.map(function (idx) {
      var h = Math.max(6, Math.round((w.avgs[idx] / max) * 64));
      var isTop = idx === topIdx;
      return '<div class="d' + (isTop ? ' top' : '') + '"><i style="height:' + h + 'px"></i><b>' + DAYS_AR[idx].replace('ال', '') + '</b></div>';
    }).join('');
    var note = 'أكتر يوم بتصرف فيه: <b>' + DAYS_AR[topIdx] + '</b> — متوسط ' + money(Math.round(w.avgs[topIdx])) +
      (minIdx > -1 && minIdx !== topIdx ? ' · أقل يوم: ' + DAYS_AR[minIdx] + ' (' + money(Math.round(w.avgs[minIdx])) + ')' : '');
    var html = '<div class="section" id="x50-week"><div class="section-head"><h2>أيام الأسبوع</h2>' +
      '<span class="tiny muted">آخر 12 أسبوع</span></div><div class="card pad">' +
      '<div class="tiny muted">متوسط اللي بتصرفه في كل يوم من أيام الأسبوع</div>' +
      '<div class="x50-wk">' + bars + '</div>' +
      '<div class="tiny muted" style="margin-top:10px;line-height:1.7">' + note + '</div>' +
      '</div></div>';
    var host = null;
    var heads = root.querySelectorAll('.section-head h2');
    for (var k = 0; k < heads.length; k++) {
      if ((heads[k].textContent || '').indexOf('تصدير ونسخ احتياطي') > -1) { host = heads[k].closest('.section'); break; }
    }
    var box = document.createElement('div');
    box.innerHTML = html;
    var card = box.firstElementChild;
    if (host && host.parentNode) host.parentNode.insertBefore(card, host);
    else root.appendChild(card);
  }

  /* توضيح مرة واحدة فوق القايمة إن النسبة من إجمالي المصروف */
  function fixCatHead() {
    var heads = document.querySelectorAll('#view .section-head');
    for (var i = 0; i < heads.length; i++) {
      var h = heads[i].querySelector('h2');
      if (!h || (h.textContent || '').indexOf('تفصيل البنود') === -1) continue;
      var sub = heads[i].querySelector('.tiny');
      if (!sub || sub.getAttribute('data-x50')) return;
      sub.textContent = (sub.textContent || '').trim() + ' · النسبة من المصروف';
      sub.setAttribute('data-x50', '1');
      return;
    }
  }

  var pending = false;
  function refresh() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      try { fixRatio(); } catch (e) {}
      try { fixCatRows(); } catch (e) {}
      try { fixCatHead(); } catch (e) {}
      try { buildWeekCard(); } catch (e) {}
    });
  }

  document.addEventListener('input', refresh, true);
  document.addEventListener('change', refresh, true);
  document.addEventListener('click', refresh, true);

  function arm() {
    var root = document.getElementById('view');
    if (root) new MutationObserver(refresh).observe(root, { childList: true, subtree: true });
    refresh();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arm);
  else arm();
})();
