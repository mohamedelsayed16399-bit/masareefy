/* مصاريفي — وحدات إضافية 20: تراجع بعد الحذف لكل الأماكن المهمة + إشعار أطول */
(function () {
  if (window.__x20) return; window.__x20 = true;

  var css = [
    '.undo-bar{position:fixed;bottom:calc(104px + var(--safe-b));left:50%;transform:translateX(-50%) translateY(12px);',
    'background:#0B3B34;color:#fff;border-radius:16px;padding:10px 12px 10px 16px;display:flex;align-items:center;gap:10px;',
    'width:calc(100% - 28px);max-width:360px;box-sizing:border-box;z-index:70;box-shadow:0 12px 34px rgba(0,0,0,.32);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;font-size:13px;font-weight:600}',
    '.undo-bar.show{opacity:1;transform:translateX(-50%) translateY(0);pointer-events:auto}',
    '.undo-bar span{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;line-height:1.35}',
    '.undo-act{background:rgba(255,255,255,.18);color:#fff;border:0;border-radius:11px;min-height:44px;padding:0 16px;font:inherit;font-size:13px;font-weight:800;cursor:pointer;white-space:nowrap;flex:0 0 auto}'
  ].join('');
  var st = document.createElement('style');
  st.id = 'extras20-css'; st.textContent = css; document.head.appendChild(st);

  /* شريط «تراجع» مستقل (مش بيستخدم إشعار التطبيق اللي بيتقفل بسرعة) */
  var barT = null;
  function hideBar() {
    var b = document.getElementById('undoBar');
    if (!b) return;
    b.classList.remove('show');
    setTimeout(function () { if (b && !b.classList.contains('show')) b.remove(); }, 220);
  }
  function longToast(msg, label, fn) {
    var old = document.getElementById('undoBar');
    if (old) old.remove();
    var b = document.createElement('div');
    b.id = 'undoBar';
    b.className = 'undo-bar';
    b.setAttribute('role', 'status');
    var sp = document.createElement('span');
    sp.textContent = msg;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'undo-act';
    btn.textContent = label;
    btn.addEventListener('click', function () {
      try { if (typeof fn === 'function') fn(); } catch (e) { console.error('x20 undo', e); }
      hideBar();
    });
    b.appendChild(sp); b.appendChild(btn);
    document.body.appendChild(b);
    requestAnimationFrame(function () { b.classList.add('show'); });
    clearTimeout(barT);
    barT = setTimeout(hideBar, 10000);
  }
  try { toastAction = function (msg, label, fn) { longToast(msg, label, fn); }; } catch (e) {}

  function findById(list, id) {
    if (!Array.isArray(list)) return null;
    for (var i = 0; i < list.length; i++) if (list[i] && list[i].id === id) return list[i];
    return null;
  }

  function delFixed(id) {
    var fx = findById(state.fixed, id);
    if (!fx) return;
    state.fixed = state.fixed.filter(function (x) { return x.id !== id; });
    save(); render();
    toastAction('تم حذف ' + fx.title, 'تراجع', function () {
      state.fixed.push(fx); save(); render();
      toast('رجّعنا ' + fx.title);
    });
  }

  function delGoal(id) {
    var g = findById(state.goals, id);
    if (!g) return;
    state.goals = state.goals.filter(function (x) { return x.id !== id; });
    save(); render();
    toastAction('تم حذف هدف ' + g.title, 'تراجع', function () {
      state.goals.push(g); save(); render();
      toast('رجع الهدف');
    });
  }

  function upListSafe() {
    try { if (typeof upList === 'function') return upList(); } catch (e) {}
    return Array.isArray(state.upcoming) ? state.upcoming : [];
  }
  function delUpcoming(id) {
    var list = upListSafe();
    var p = findById(list, id);
    if (!p) return;
    state.upcoming = list.filter(function (x) { return x.id !== id; });
    save(); render();
    try { if (typeof openUpcomingSheet === 'function') openUpcomingSheet(); } catch (e) {}
    toastAction('تم حذف ' + (p.title || 'المصروف المخطط'), 'تراجع', function () {
      state.upcoming = (Array.isArray(state.upcoming) ? state.upcoming : []).concat([p]);
      save(); render();
      try { if (typeof openUpcomingSheet === 'function') openUpcomingSheet(); } catch (e) {}
      toast('رجع المصروف');
    });
  }

  /* بنمسك الضغطة قبل معالج الحذف القديم (اللي كان بيسأل بـ confirm ومش بيرجّع حاجة) */
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var a = el.dataset.act;
    if (a === 'del-fixed') { e.stopImmediatePropagation(); e.preventDefault(); delFixed(el.dataset.id); }
    else if (a === 'del-goal') { e.stopImmediatePropagation(); e.preventDefault(); delGoal(el.dataset.id); }
    else if (a === 'up-del') { e.stopImmediatePropagation(); e.preventDefault(); delUpcoming(el.dataset.id); }
  }, true);

  window.X20_TEST = { delFixed: delFixed, delGoal: delGoal, delUpcoming: delUpcoming };
})();
/* مصاريفي — وحدات إضافية 21: تراجع بعد الحذف في الديون والأقساط والتحويلات والبنود والصور */
(function () {
  if (window.__x21) return; window.__x21 = true;

  function byId(list, id) {
    if (!Array.isArray(list)) return null;
    for (var i = 0; i < list.length; i++) if (list[i] && list[i].id === id) return list[i];
    return null;
  }
  function undoBar(msg, fn) {
    try { toastAction(msg, 'تراجع', fn); } catch (e) { try { toast(msg); } catch (e2) {} }
  }
  function reopen(fn) { try { if (typeof fn === 'function') fn(); } catch (e) {} }

  function delDebt(id) {
    var list = debtsList();
    var d = byId(list, id);
    if (!d) return;
    state.debts = list.filter(function (x) { return x.id !== id; });
    save(); render(); reopen(window.openDebtsSheet);
    undoBar('اتحذف الدين' + (d.person ? ' (' + d.person + ')' : ''), function () {
      state.debts = debtsList().concat([d]);
      save(); render(); reopen(window.openDebtsSheet);
      toast('رجع الدين');
    });
  }

  function delPlan(id) {
    var list = plansList();
    var p = byId(list, id);
    if (!p) return;
    state.installments = list.filter(function (x) { return x.id !== id; });
    save(); render(); reopen(window.openPlansSheet);
    undoBar('اتحذف القسط' + (p.title ? ' (' + p.title + ')' : ''), function () {
      state.installments = plansList().concat([p]);
      save(); render(); reopen(window.openPlansSheet);
      toast('رجع القسط');
    });
  }

  function delTransfer(id) {
    var list = transfersList();
    var tr = byId(list, id);
    if (!tr) return;
    state.transfers = list.filter(function (x) { return x.id !== id; });
    save(); render(); reopen(window.openWalletsSheet);
    undoBar('اتحذف التحويل', function () {
      state.transfers = transfersList().concat([tr]);
      save(); render(); reopen(window.openWalletsSheet);
      toast('رجع التحويل');
    });
  }

  function delCat(id) {
    var c = (typeof CAT !== 'undefined') ? CAT[id] : null;
    if (!c || !c.custom) return;
    var movedIds = state.tx.filter(function (t) { return t.cat === id; }).map(function (t) { return t.id; });
    var savedBudget = (state.budgets && state.budgets[id] !== undefined) ? state.budgets[id] : undefined;
    var savedEntry = byId(customCats(), id);

    state.tx.forEach(function (t) { if (t.cat === id) t.cat = 'other'; });
    state.customCats = customCats().filter(function (x) { return x.id !== id; });
    if (state.budgets) delete state.budgets[id];
    delete CAT[id];
    if (typeof EXPENSE_CATS !== 'undefined') {
      var i = EXPENSE_CATS.findIndex(function (x) { return x.id === id; });
      if (i >= 0) EXPENSE_CATS.splice(i, 1);
    }
    save(); render(); reopen(window.openCatsSheet);
    undoBar('اتحذف البند' + (movedIds.length ? ' ونُقلت ' + pl(movedIds.length, 'عملية', 'عمليتين', 'عمليات', 'عملية') + ' لأخرى' : ''), function () {
      if (!CAT[id]) { CAT[id] = c; if (typeof EXPENSE_CATS !== 'undefined') EXPENSE_CATS.push(c); }
      if (savedEntry && !byId(customCats(), id)) customCats().push(savedEntry);
      if (savedBudget !== undefined && state.budgets) state.budgets[id] = savedBudget;
      state.tx.forEach(function (t) { if (movedIds.indexOf(t.id) >= 0) t.cat = id; });
      save(); render(); reopen(window.openCatsSheet);
      toast('رجع البند وعملياته');
    });
  }

  function stClean(which) {
    var ph = stPhotoStats();
    if (!ph.count) { toast('مفيش صور تتمسح'); return; }
    var cutoff = Date.now() - 90 * 86400000;
    var list = which === 'old'
      ? state.tx.filter(function (t) { return t.receipt && (Number(t.createdAt) || Date.parse(t.date) || 0) < cutoff; })
      : state.tx.filter(function (t) { return t.receipt; });
    if (!list.length) { toast(which === 'old' ? 'مفيش صور أقدم من ٣ شهور' : 'مفيش صور تتمسح'); return; }
    var saved = list.map(function (t) { return { id: t.id, receipt: t.receipt }; });
    var freed = 0;
    list.forEach(function (t) { try { freed += stBytes(String(t.receipt)); } catch (e) {} });
    list.forEach(function (t) { delete t.receipt; });
    save(); render(); reopen(window.openStorageSheet);
    var label = list.length + ' صورة';
    try { label += ' (' + stSizeLabel(freed) + ')'; } catch (e) {}
    undoBar('اتمسحت ' + label, function () {
      saved.forEach(function (s) {
        for (var i = 0; i < state.tx.length; i++) if (state.tx[i].id === s.id) { state.tx[i].receipt = s.receipt; break; }
      });
      save(); render(); reopen(window.openStorageSheet);
      toast('رجعت الصور');
    });
  }

  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var a = el.dataset.act;
    var stop = function () { e.stopImmediatePropagation(); e.preventDefault(); };
    if (a === 'del-debt') { stop(); delDebt(el.dataset.id); }
    else if (a === 'del-plan') { stop(); delPlan(el.dataset.id); }
    else if (a === 'del-transfer') { stop(); delTransfer(el.dataset.id); }
    else if (a === 'del-cat') { stop(); delCat(el.dataset.id); }
    else if (a === 'st-clean-old') { stop(); stClean('old'); }
    else if (a === 'st-clean-all') { stop(); stClean('all'); }
  }, true);

  window.X21_TEST = { delDebt: delDebt, delPlan: delPlan, delTransfer: delTransfer, delCat: delCat, stClean: stClean };
})();


/* R38: شريط "ارجع للشهر الحالي" لما تكون بتتفرج على شهر قديم */
(function () {
  if (window.__X23) return; window.__X23 = 1;
  function inject() {
    try {
      if (typeof month === 'undefined' || typeof monthKey !== 'function') return;
      var page = document.querySelector('#view main.page');
      var nav = document.querySelector('#view .month-nav');
      if (!page || !nav) return;
      var bar = document.getElementById('oldMonthBar');
      if (month >= monthKey()) { if (bar) bar.remove(); return; }
      if (bar) return;
      var wrap = document.createElement('div');
      wrap.className = 'section';
      wrap.id = 'oldMonthBar';
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'old-month';
      b.setAttribute('aria-label', 'ارجع للشهر الحالي');
      b.innerHTML = '<span>بتتفرج على شهر قديم</span><span class="om-go">ارجع للشهر الحالي ←</span>';
      b.addEventListener('click', function () {
        month = monthKey();
        if (typeof txnFilter === 'object' && txnFilter) txnFilter.month = monthKey();
        if (typeof render === 'function') render();
      });
      wrap.appendChild(b);
      page.insertBefore(wrap, page.firstChild);
    } catch (e) {}
  }
  function arm() {
    var host = document.getElementById('view');
    if (!host) { setTimeout(arm, 120); return; }
    new MutationObserver(inject).observe(host, { childList: true, subtree: false });
    inject();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arm); else arm();
  window.X23_TEST = { inject: inject };
})();

/* R40: شرائح "النهاردة / امبارح / تاريخ تاني" في شاشة إضافة العملية */
(function () {
  if (window.__X24) return; window.__X24 = 1;
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function yesterday() { var d = new Date(); d.setDate(d.getDate() - 1); return ymd(d); }
  function methodName() {
    var s = document.getElementById('fMethod');
    if (s && s.options && s.selectedIndex >= 0) return s.options[s.selectedIndex].textContent.trim();
    return '';
  }
  function refresh(dateStr) {
    var inp0 = document.getElementById('fDate');
    if (inp0 && inp0.value) dateStr = inp0.value;
    try { if (window.sheetForm && sheetForm.date !== dateStr) sheetForm.date = dateStr; } catch (e) {}
    var label = dateStr === todayStr() ? 'النهاردة' : (dateStr === yesterday() ? 'امبارح' : dateStr);
    var meta = document.querySelector('.qc-meta');
    if (meta && meta.firstElementChild) meta.firstElementChild.textContent = (methodName() || '') + ' · ' + label;
    var sub = document.querySelector('.qa-sub');
    if (sub) sub.textContent = (methodName() || '') + ' · ' + label;
    document.querySelectorAll('.x-date-row .chip').forEach(function (c) {
      var a = c.getAttribute('data-act');
      var on = (a === 'x-date-today' && dateStr === todayStr()) || (a === 'x-date-yest' && dateStr === yesterday());
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function inject() {
    try {
      var meta = document.querySelector('.qc-meta');
      if (!meta) return;
      if (document.getElementById('xDateRow')) { refresh((window.sheetForm && sheetForm.date) || todayStr()); return; }
      var row = document.createElement('div');
      row.className = 'x-date-row';
      row.id = 'xDateRow';
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', 'تاريخ العملية');
      row.innerHTML = '<button type="button" class="chip" data-act="x-date-today" aria-pressed="true">النهاردة</button>' +
        '<button type="button" class="chip" data-act="x-date-yest" aria-pressed="false">امبارح</button>' +
        '<button type="button" class="chip" data-act="x-date-more" aria-pressed="false">تاريخ تاني…</button>';
      meta.parentNode.insertBefore(row, meta.nextSibling);
      refresh((window.sheetForm && sheetForm.date) || todayStr());
    } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var act = el.getAttribute('data-act');
    if (act !== 'x-date-today' && act !== 'x-date-yest' && act !== 'x-date-more') return;
    e.preventDefault(); e.stopPropagation();
    if (act === 'x-date-more') {
      var box = document.getElementById('qaAll');
      if (box) box.hidden = false;
      var dt = document.getElementById('fDate');
      if (dt) { try { dt.scrollIntoView({ block: 'center', behavior: 'smooth' }); dt.focus({ preventScroll: true }); } catch (err) { dt.focus(); } }
      return;
    }
    var d = act === 'x-date-yest' ? yesterday() : todayStr();
    try { sheetForm.date = d; } catch (e) {}
    var inp = document.getElementById('fDate');
    if (inp) inp.value = d;
    refresh(d);
  }, true);
  function arm() {
    var _open = window.openSheet;
    if (typeof _open === 'function' && !_open.__x24) {
      window.openSheet = function (html, opts) {
        var r = _open.apply(this, arguments);
        inject();
        return r;
      };
      window.openSheet.__x24 = 1;
    }
    inject();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(arm, 0); }); else setTimeout(arm, 0);
  window.X24_TEST = { inject: inject, refresh: refresh };
})();

/* R41: تراجع بعد تسجيل عملية جديدة (مش بس بعد الحذف) */
(function () {
  if (window.__X25) return; window.__X25 = 1;
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function yest() { var d = new Date(); d.setDate(d.getDate() - 1); return ymd(d); }
  var _save = saveTxFromSheet;
  saveTxFromSheet = function () {
    var f = sheetForm || {};
    var editing = !!f.editing;
    var prevLen = state.tx.length;
    var prevIds = state.tx.map(function (t) { return t.id; });
    _save.apply(this, arguments);
    if (editing || state.tx.length <= prevLen) return;
    var added = state.tx[state.tx.length - 1];
    if (!added || prevIds.indexOf(added.id) > -1) return;
    var amt = added.amount, dt = added.date, cid = added.id;
    var dayLabel = dt === todayStr() ? '' : (dt === yest() ? ' · امبارح' : ' · ' + dt);
    try {
      toastAction('اتسجلت ' + num(amt) + ' ج.م' + dayLabel, 'تراجع', function () {
        state.tx = state.tx.filter(function (t) { return t.id !== cid; });
        save(); render();
        var sh = document.querySelector('.sheet');
        if ((!sh || sh.hidden) && typeof openTxSheet === 'function') { try { openTxSheet(null); } catch (e) {} }
        var a = document.getElementById('fAmount');
        if (a) {
          a.value = String(amt);
          try { sheetForm.amount = String(amt); sheetForm.date = dt; } catch (e) {}
          try { a.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
        }
        toast('اتشالت العملية — عدّل المبلغ واحفظ تاني');
      });
    } catch (e) {}
  };
  window.X25_TEST = { yest: yest };
})();
