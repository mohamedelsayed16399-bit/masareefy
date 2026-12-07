/* R51 — مصاريفي: الأرقام الكبيرة بتدخل في مكانها، سطر الهيدر ما يتقطّعش، وزر إخفاء المبالغ */
(function () {
  if (window.__x51) return; window.__x51 = 1;

  var css = [
    '.hero-progress .meta{flex-wrap:wrap;row-gap:2px}',
    '.hero-progress .meta span{white-space:nowrap}',
    '.x51-fit{white-space:nowrap!important}',
    '.cat-row .body,.cat-row .l1,.cat-row .l2,.tx .body,.tx .l1,.wk-v,.hero-balance{min-width:0}',
    '.cat-row .l1>span,.tx .body>span{min-width:0}',
    '.card.pad.wk .row{flex-wrap:wrap;row-gap:6px}',
    '.cat-row .l1{flex-wrap:wrap;row-gap:2px}',
    '.cat-row .l1>span{max-width:100%}',
    '.cat-row{overflow:hidden}',
    '.section-head{flex-wrap:wrap;row-gap:2px}',
    '.section-head .tiny{min-width:0;max-width:100%}',
    '.hm-cell{overflow:hidden}',
    '.x51-eye{min-width:44px;min-height:44px}',
    '.x51-blur{filter:blur(6px);transition:filter .12s ease}'
  ].join('');

  var st = document.createElement('style');
  st.id = 'extras24-r51';
  st.textContent = css;
  document.head.appendChild(st);

  /* 1) الأرقام الكبيرة: تصغير تلقائي لحد ما تدخل جوه العنصر بدل ما تكسر الصفحة */
  /* 2) النسب المستحيلة: 7,462,605٪ مش رقم يتقري — بنحطها في سقف مفهوم */
  try {
    var _pct = pct;
    pct = function (n) {
      var v = Math.abs(Number(n) || 0);
      if (v >= 1000) return '999٪+';
      return _pct(n);
    };
  } catch (e) {}

  var RULES = [
    ['.hero-balance .amount', 9],
    ['.wk-v', 8],
    ['.hero-chip .val', 8],
    ['.stat .v', 8],
    ['.tx .amt', 9],
    ['.l1>span:last-child', 9],
    ['.cat-row .l1>span:last-child', 9],
    ['.budget-total b', 10]
  ];
  function fitMoney() {
    for (var r = 0; r < RULES.length; r++) {
      var sel = RULES[r][0], max = RULES[r][1];
      var els = document.querySelectorAll(sel);
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        if (el.getAttribute('data-x51b') === null) {
          el.setAttribute('data-x51b', String(parseFloat(getComputedStyle(el).fontSize) || 14));
        }
        var base = parseFloat(el.getAttribute('data-x51b')) || 14;
        var t = (el.innerText || '').replace(/\s+/g, '');
        var len = t.length;
        if (len > max) el.style.fontSize = Math.max(9, Math.round(base * max / len)) + 'px';
        else el.style.fontSize = '';
      }
    }
  }

  /* 2) زر إخفاء المبالغ (خصوصية) */
  var PRIV_KEY = 'masareefy.priv';
  function applyPriv(on) {
    var root = document.documentElement;
    if (on) root.classList.add('x51-priv');
    else root.classList.remove('x51-priv');
  }
  try { applyPriv(localStorage.getItem(PRIV_KEY) === '1'); } catch (e) {}

  function addEye() {
    var acts = document.querySelector('.hero-actions');
    if (!acts || acts.querySelector('[data-act="x51-priv"]')) return;
    var b = document.createElement('button');
    b.className = 'icon-btn x51-eye';
    b.setAttribute('data-act', 'x51-priv');
    b.setAttribute('aria-label', 'إخفاء المبالغ');
    b.setAttribute('aria-pressed', document.documentElement.classList.contains('x51-priv') ? 'true' : 'false');
    b.innerHTML = '<svg class="ci" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.6 12S6.2 5.8 12 5.8 21.4 12 21.4 12 17.8 18.2 12 18.2 2.6 12 2.6 12z"/><circle cx="12" cy="12" r="3.1"/></svg>';
    acts.insertBefore(b, acts.firstChild);
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    var b = t && t.closest ? t.closest('[data-act="x51-priv"]') : null;
    if (!b) return;
    var on = !document.documentElement.classList.contains('x51-priv');
    applyPriv(on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    try { localStorage.setItem(PRIV_KEY, on ? '1' : '0'); } catch (err) {}
    try { toast(on ? 'المبالغ مخفية — دوس على العين تاني' : 'المبالغ ظاهرة تاني'); } catch (err) {}
  }, true);

  function markPriv() {
    var on = document.documentElement.classList.contains('x51-priv');
    var root = document.getElementById('view');
    if (!root) return;
    if (!on) {
      var wraps = root.querySelectorAll('span.x51-w');
      for (var i = 0; i < wraps.length; i++) {
        var w = wraps[i];
        if (w.parentNode) w.parentNode.replaceChild(document.createTextNode(w.textContent), w);
      }
      var old = root.querySelectorAll('.x51-blur');
      for (var j = 0; j < old.length; j++) old[j].classList.remove('x51-blur');
      return;
    }
    var els = root.querySelectorAll('*');
    for (var k = 0; k < els.length; k++) {
      var el = els[k];
      if (el.classList.contains('x51-w')) continue;
      /* نص جوه العنصر نفسه (مش جوه أبنائه): بنلفّه في span يتشوّه بدل ما نشوّه السطر كله */
      var kids = Array.prototype.slice.call(el.childNodes);
      for (var n = 0; n < kids.length; n++) {
        var node = kids[n];
        if (node.nodeType !== 3) continue;
        var val = node.nodeValue || '';
        if (!/\d/.test(val) || !val.trim()) continue;
        var sp = document.createElement('span');
        sp.className = 'x51-blur x51-w';
        sp.textContent = val;
        el.replaceChild(sp, node);
      }
      if (el.children.length) continue;
      var t = el.textContent || '';
      if (!/\d/.test(t)) continue;
      if (!el.classList.contains('x51-blur')) el.classList.add('x51-blur');
    }
  }

  var pending = false;
  function refresh() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      try { addEye(); } catch (e) {}
      try { fitMoney(); } catch (e) {}
      try { markPriv(); } catch (e) {}
    });
  }

  document.addEventListener('input', refresh, true);
  document.addEventListener('change', refresh, true);
  document.addEventListener('click', refresh, true);
  window.addEventListener('resize', refresh);

  function arm() {
    var root = document.getElementById('view');
    if (root) new MutationObserver(refresh).observe(root, { childList: true, subtree: true });
    refresh();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arm);
  else arm();
})();
