/* مصاريفي — وحدات إضافية 19: تراجع عن الاسترجاع + شيل الزرار المضلّل للنسخة الاحتياطية */
(function () {
  if (window.__x19) return; window.__x19 = true;
  var css = [
    '.hm{grid-template-columns:repeat(7,minmax(0,1fr))!important;gap:5px!important}',
    '.hm-pad{min-width:0!important}',
    '.hm-cell{aspect-ratio:auto!important;min-width:0!important;min-height:44px!important}',
    '.hm-cell span{font-size:8.5px!important}',
    '.seg button{min-height:44px!important}',
    '.icon-btn{min-height:44px!important}'
  ].join('');
  var st = document.createElement('style');
  st.id = 'extras19-css'; st.textContent = css; document.head.appendChild(st);

  var UNDO_KEY = 'masareefy.undosnap.v1';
  var MAX_UNDO = 1200000;

  function readUndo() {
    try {
      var raw = museLS.getItem(UNDO_KEY);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || !o.data || !Array.isArray(o.data.tx)) return null;
      return o;
    } catch (e) { return null; }
  }
  function writeUndo() {
    try {
      var payload = JSON.stringify({ at: Date.now(), data: state });
      if (payload.length > MAX_UNDO) {
        try { museLS.removeItem(UNDO_KEY); } catch (e) {}
        return false;
      }
      museLS.setItem(UNDO_KEY, payload);
      return true;
    } catch (e) { return false; }
  }
  function clearUndo() { try { museLS.removeItem(UNDO_KEY); } catch (e) {} }

  /* خد لقطة من البيانات قبل أي استرجاع، عشان المستخدم يقدر يتراجع */
  try {
    var _apply = rs9Apply;
    if (typeof _apply === 'function') {
      rs9Apply = function (mode) { writeUndo(); return _apply(mode); };
    }
  } catch (e) {}

  function undoRowHTML() {
    var u = readUndo();
    if (!u) return '';
    var when = '';
    try { when = new Date(u.at).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' }); } catch (e) {}
    var n = u.data.tx.length;
    return '<button class="setting" data-act="undo-restore" style="min-height:56px"><span class="ic">' + ic('save') + '</span>' +
      '<span class="tx"><span class="t1">تراجع عن آخر استرجاع</span>' +
      '<span class="t2">رجّع بيانات ' + esc(when) + ' (' + pl(n, 'عملية', 'عمليتين', 'عمليات', 'عملية') + ') — اللي كانت قبل الاسترجاع</span></span>' +
      '<span class="arrow">←</span></button>';
  }

  function doUndo() {
    var u = readUndo();
    if (!u) { toast('مفيش استرجاع نتراجع عنه'); return; }
    var msg = 'هنرجّع بياناتك زي ما كانت قبل آخر استرجاع (' + pl(u.data.tx.length, 'عملية', 'عمليتين', 'عمليات', 'عملية') + '). اللي اتضاف بعد كده هيتم استبداله. نكمل؟';
    if (typeof confirm === 'function' && !confirm(msg)) return;
    try {
      state = u.data;
      save();
      clearUndo();
      render();
      toast('رجّعت بياناتك زي ما كانت');
    } catch (e) { console.error('x19 undo', e); toast('تعذّر التراجع'); }
  }


  /* خلايا التقويم: النص الغامق على الأخضر الفاتح بدل الأبيض اللي كان بيضيع */
  function fixHeat() {
    try {
      if (typeof view === 'undefined' || view !== 'reports') return;
      var cells = document.querySelectorAll('.hm-cell');
      for (var i = 0; i < cells.length; i++) {
        var c = cells[i];
        var bg = c.style.background || '';
        var m = bg.match(/rgba\(\s*14\s*,\s*124\s*,\s*102\s*,\s*([\d.]+)\s*\)/);
        if (m) {
          var a = Math.min(0.42, Number(m[1]) || 0.1);
          c.style.background = 'rgba(14,124,102,' + a + ')';
        }
        c.style.color = 'var(--ink)';
        var sp = c.querySelector('span');
        if (sp) {
          var tx = String(sp.textContent || '').trim();
          if (/ألف$/.test(tx)) sp.textContent = tx.replace(/\s*ألف$/, 'ك');
          else if (/مليون$/.test(tx)) sp.textContent = tx.replace(/\s*مليون$/, 'م');
        }
      }
    } catch (e) {}
  }

  function decorate19() {
    try {
      fixHeat();
      if (typeof view === 'undefined' || view !== 'settings') return;
      var root = document.getElementById('view');
      if (!root) return;
      var card = root.querySelector('.card.pad');
      if (!card) return;
      /* الزرار القديم كان بيعمل تنزيل على طول بدل ما يشرح — اتشال */
      var old = card.querySelectorAll('[data-act="backup-info"]');
      for (var i = 0; i < old.length; i++) old[i].remove();
      var mine = card.querySelectorAll('[data-act="undo-restore"]');
      for (var j = 0; j < mine.length; j++) mine[j].remove();
      var html = undoRowHTML();
      if (html) card.insertAdjacentHTML('beforeend', html);
    } catch (e) { console.error('x19 decorate', e); }
  }

  var _r19 = render;
  render = function () { _r19(); decorate19(); };

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) return;
    if (el.dataset.act === 'undo-restore') doUndo();
  });

  window.X19_TEST = { read: readUndo, write: writeUndo, clear: clearUndo, undo: doUndo };
})();

/* R42: حالة "لسه مفيش مخصص" في شاشة الميزانية + تراجع بعد تعديل عملية */
(function () {
  if (window.__X26) return; window.__X26 = 1;

  /* 1) الميزانية: بدل "تجاوزت بـ 1,324" لما المخصص = 0 */
  function fixBudgetCard() {
    try {
      var card = document.querySelector('#view .budget-total');
      if (!card) return;
      var total = budgetTotalFor(month);
      if (total > 0) return;
      if (card.getAttribute('data-x26') === '1') return;
      var byCat = spendByCat(month);
      var spent = 0;
      for (var k in byCat) if (Object.prototype.hasOwnProperty.call(byCat, k)) spent += byCat[k];
      card.setAttribute('data-x26', '1');
      card.innerHTML = '<div class="top"><span class="small muted">المخصص للصرف</span><b>0 ج.م</b></div>' +
        '<div class="tiny muted" style="margin-top:8px;line-height:1.5">لسه محددتش مخصص لشهر ' + esc(monthLabel(month)) + '.' +
        (spent > 0 ? ' صرفت ' + money(spent) + ' من غير مخصص.' : '') +
        ' حدد مبالغ البنود عشان تعرف فاضل لك كام.</div>' +
        '<button class="btn soft" data-act="x26-go-limits" style="margin-top:10px;min-height:44px">حدد مبالغ البنود</button>';
    } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act="x26-go-limits"]') : null;
    if (!el) return;
    e.preventDefault(); e.stopPropagation();
    var head = Array.from(document.querySelectorAll('#view .section-head h2')).find(function (h) { return h.textContent.indexOf('حدود البنود') > -1; });
    if (head) { try { head.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (err) { head.scrollIntoView(); } }
  }, true);
  function armObs() {
    var host = document.getElementById('view');
    if (!host) { setTimeout(armObs, 120); return; }
    new MutationObserver(fixBudgetCard).observe(host, { childList: true });
    fixBudgetCard();
  }

  /* 2) تراجع بعد تعديل عملية موجودة */
  var _save = saveTxFromSheet;
  saveTxFromSheet = function () {
    var f = sheetForm || {};
    var editing = !!f.editing;
    var snapshot = null;
    if (editing) {
      var cur = state.tx.find(function (t) { return t.id === f.id; });
      if (cur) snapshot = JSON.parse(JSON.stringify(cur));
    }
    _save.apply(this, arguments);
    if (!editing || !snapshot) return;
    var after = state.tx.find(function (t) { return t.id === snapshot.id; });
    if (!after) return;
    if (after.amount === snapshot.amount && after.cat === snapshot.cat && after.date === snapshot.date && after.note === snapshot.note) return;
    try {
      toastAction('اتعدلت العملية (' + num(after.amount) + ' ج.م)', 'تراجع', function () {
        state.tx = state.tx.map(function (t) { return t.id === snapshot.id ? snapshot : t; });
        save(); render();
        toast('رجعت القيمة القديمة');
      });
    } catch (e) {}
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', armObs); else armObs();
  window.X26_TEST = { fixBudgetCard: fixBudgetCard };
})();
