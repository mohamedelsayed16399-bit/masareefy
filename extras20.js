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
