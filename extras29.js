/* R56 — مصاريفي: أرقام الهيرو ما تتقصّش، عنوان العملية ما يتداخلش مع المبلغ، زرار الشهر شكله زرار، وتاريخ البند */
(function () {
  if (window.__x56) return; window.__x56 = 1;

  var css = [
    /* 1) العملية: العنوان الطويل كان بيطلع برة الكارت ويتداخل مع المبلغ */
    '.tx-list .tx .t1,.tx-list .tx .t2{display:block!important;max-width:100%}',
    '.tx-list .tx .amt{flex:none;white-space:nowrap;margin-inline-start:auto}',

    /* 2) شرائح الهيرو: الأرقام الكبيرة كانت بتتقص عند 320 */
    '.hero-chip{min-width:0}',
    '.hero-chip>div{min-width:0;flex:1}',
    '.hero-chip .val{display:block;white-space:nowrap}',

    /* 3) زرار الشهر: كان عليه خط تحت زي لينك مكسور */
    '[data-act="x55-months"]{text-decoration:none!important;cursor:pointer}',
    'span[data-act="x55-months"]{border:1px solid var(--line);background:var(--card-2);border-radius:99px;padding:5px 12px!important;display:inline-flex!important;align-items:center;gap:5px;min-height:44px;font-weight:700}',
    'span[data-act="x55-months"]::after{content:"⌄";font-size:13px;line-height:1;opacity:.55;transform:translateY(-2px)}',
    '.month-label[data-act="x55-months"]{text-decoration:none!important;display:inline-flex!important;align-items:center;justify-content:center;min-height:44px;padding:0 8px}',

    /* 3b) زرار التثبيت كان 38px — لازم 44 */
    '[data-act="install"],[data-act="x52-install"]{min-height:44px;display:inline-flex;align-items:center;justify-content:center}',

    /* 4) تاريخ البند */
    '.cat-row[data-act="x56-cat"]{cursor:pointer}',
    '.cat-row[data-act="x56-cat"]:active{background:var(--card-2)}',
    '.x56-mrow{display:flex;align-items:center;gap:9px;padding:10px 0;border-bottom:1px solid var(--line);min-height:44px}',
    '.x56-mrow:last-of-type{border-bottom:0}',
    '.x56-mrow .nm{width:74px;flex:none;font-size:11px;color:var(--muted);white-space:nowrap}',
    '.x56-mrow .bx{flex:1;min-width:0;height:10px;border-radius:99px;background:var(--card-2);overflow:hidden}',
    '.x56-mrow .bx i{display:block;height:100%;border-radius:99px;background:var(--brand)}',
    '.x56-mrow .vl{flex:none;font-size:12px;font-weight:800;white-space:nowrap;font-variant-numeric:tabular-nums}',
    '.x56-stat{display:flex;gap:8px;margin:2px 0 12px}',
    '.x56-stat>div{flex:1;min-width:0;background:var(--card-2);border-radius:14px;padding:10px 11px}',
    '.x56-stat .k{font-size:11px;color:var(--muted)}',
    '.x56-stat .v{font-size:13.5px;font-weight:800;margin-top:3px;line-height:1.3;white-space:normal;overflow-wrap:anywhere}'
  ].join('');
  var st = document.createElement('style');
  st.id = 'extras29-r56';
  st.textContent = css;
  document.head.appendChild(st);

  /* 1) الأرقام الكبيرة في شرائح الهيرو: نصغّر الخط بالتدريج لحد ما يدخل */
  function fitChips() {
    var vals = document.querySelectorAll('.hero-chip .val');
    for (var i = 0; i < vals.length; i++) {
      var v = vals[i];
      v.style.fontSize = '';
      var size = parseFloat(getComputedStyle(v).fontSize) || 14.5;
      var guard = 0;
      while (v.scrollWidth > v.clientWidth + 1 && size > 9 && guard++ < 30) {
        size -= 0.5;
        v.style.fontSize = size + 'px';
      }
    }
  }

  var MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function mlabel(k) {
    var p = String(k).split('-');
    var m = Number(p[1]);
    return (MON[m - 1] || k) + ' ' + String(p[0]).slice(2);
  }

  /* 2) تاريخ البند: آخر 6 شهور للبند ده */
  function catSheet(catId) {
    var c = (typeof CAT !== 'undefined' && CAT[catId]) || { name: catId, icon: 'tag', color: '#888' };
    var keys = [];
    var base = new Date();
    for (var i = 5; i >= 0; i--) {
      var dd = new Date(base.getFullYear(), base.getMonth() - i, 1);
      keys.push(monthKey(dd));
    }
    var sums = {}, counts = {};
    keys.forEach(function (k) { sums[k] = 0; counts[k] = 0; });
    var all = 0, allCount = 0;
    (state.tx || []).forEach(function (t) {
      if (t.type !== 'expense' || t.cat !== catId) return;
      var k = monthOf(t.date);
      all += Number(t.amount) || 0; allCount++;
      if (sums[k] !== undefined) { sums[k] += Number(t.amount) || 0; counts[k]++; }
    });
    var max = 0;
    keys.forEach(function (k) { if (sums[k] > max) max = sums[k]; });
    var six = keys.reduce(function (a, k) { return a + sums[k]; }, 0);
    var withData = keys.filter(function (k) { return counts[k] > 0; }).length;
    var avg = withData ? six / withData : 0;
    var topKey = keys.slice().sort(function (a, b) { return sums[b] - sums[a]; })[0];
    var limit = Number(state.budgets && state.budgets[catId]) || 0;

    var rows = keys.map(function (k) {
      var v = sums[k];
      var w = max > 0 ? Math.max((v / max) * 100, v > 0 ? 3 : 0) : 0;
      return '<div class="x56-mrow"><span class="nm">' + esc(mlabel(k)) + '</span>' +
        '<span class="bx"><i style="width:' + w + '%;background:' + (v > limit && limit > 0 ? 'var(--danger)' : 'var(--brand)') + '"></i></span>' +
        '<span class="vl">' + (v > 0 ? money(v) : '—') + '</span></div>';
    }).join('');

    openSheet(
      sheetHeader('تاريخ «' + esc(c.name) + '»', 'آخر 6 شهور · الأحمر يعني فوق الحد') +
      '<div class="x56-stat">' +
        '<div><div class="k">متوسط الشهور اللي فيها صرف</div><div class="v">' + (withData ? money(avg) : '—') + '</div></div>' +
        '<div><div class="k">أكبر شهر · ' + esc(mlabel(topKey)) + '</div><div class="v">' + (max > 0 ? money(max) : '—') + '</div></div>' +
      '</div>' +
      rows +
      '<div class="row" style="justify-content:space-between;margin-top:14px"><span class="tiny muted">إجمالي 6 شهور</span><b class="small">' + money(six) + '</b></div>' +
      '<div class="row" style="justify-content:space-between;margin-top:6px"><span class="tiny muted">' + (limit > 0 ? 'الحد الشهري' : 'مفيش حد شهري للبند') + '</span><b class="small">' + (limit > 0 ? money(limit) : '—') + '</b></div>' +
      '<div class="row" style="justify-content:space-between;margin-top:6px"><span class="tiny muted">عدد العمليات في البند (كل الشهور)</span><b class="small">' + allCount + '</b></div>' +
      '<div class="row" style="gap:8px;margin-top:14px">' +
        '<button class="btn grow" data-act="x56-cat-tx" data-cat="' + catId + '">شوف عمليات البند</button>' +
        '<button class="btn ghost" data-act="x56-close">إغلاق</button>' +
      '</div>'
    );
  }

  /* صف البند في الميزانية يبقى قابل للضغط */
  function markCats() {
    try {
      if (typeof view === 'undefined' || view !== 'budget') return;
      var head = null;
      var heads = document.querySelectorAll('#view .section-head h2');
      for (var h = 0; h < heads.length; h++) {
        if (heads[h].textContent.indexOf('حدود البنود') >= 0) { head = heads[h].closest('.section') || heads[h].parentElement.parentElement; break; }
      }
      if (!head) return;
      var rows = head.querySelectorAll('.cat-row');
      if (!rows.length) return;
      var cats = Object.keys(typeof CAT !== 'undefined' ? CAT : {}).map(function (k) { return { id: k, name: CAT[k].name }; });
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        if (r.getAttribute('data-act') === 'x56-cat') continue;
        var nmEl = r.querySelector('.l1>span');
        if (!nmEl) continue;
        var nm = nmEl.textContent.trim();
        var hit = null;
        for (var j = 0; j < cats.length; j++) {
          if (cats[j].name && nm.indexOf(cats[j].name) === 0) { hit = cats[j]; break; }
        }
        if (!hit) continue;
        r.setAttribute('data-act', 'x56-cat');
        r.setAttribute('data-cat', hit.id);
        r.setAttribute('role', 'button');
        r.setAttribute('tabindex', '0');
      }
    } catch (e) {}
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var inner = t.closest('[data-act]');
    if (inner && inner.getAttribute('data-act') !== 'x56-cat' && !/^x56-/.test(inner.getAttribute('data-act') || '')) return;
    var row = t.closest('[data-act="x56-cat"]');
    if (row) {
      e.preventDefault(); e.stopPropagation();
      try { catSheet(row.getAttribute('data-cat')); } catch (err) {}
      return;
    }
    if (t.closest('[data-act="x56-close"]')) {
      e.preventDefault(); e.stopPropagation();
      try { closeSheet(); } catch (err) {}
      return;
    }
    var jump = t.closest('[data-act="x56-cat-tx"]');
    if (jump) {
      e.preventDefault(); e.stopPropagation();
      try {
        var cid = jump.getAttribute('data-cat');
        closeSheet();
        go('txns');
        setTimeout(function () {
          try {
            var inp = document.querySelector('#view input[type="search"]');
            if (inp && CAT[cid]) { inp.value = CAT[cid].name; inp.dispatchEvent(new Event('input', { bubbles: true })); }
          } catch (err) {}
        }, 250);
      } catch (err) {}
      return;
    }
  }, true);

  var pending = false;
  function refresh() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      try { fitChips(); } catch (e) {}
      try { markCats(); } catch (e) {}
    });
  }
  refresh();
  try { new MutationObserver(refresh).observe(document.getElementById('view') || document.body, { childList: true, subtree: true }); } catch (e) {}
  window.addEventListener('resize', function () { try { fitChips(); } catch (e) {} });
})();
