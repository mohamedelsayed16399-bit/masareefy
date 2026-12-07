/* مصاريفي — وحدات إضافية 18: محور شهور السنة على الشاشات الضيقة + تصحيح شارة المستحقات */
(function () {
  if (window.__x18) return; window.__x18 = true;
  const css = [
    ':root,[data-theme="light"]{--muted:#55665D;--danger:#C22B2E;--ok:#0C6F5B}',
    '[data-theme="light"] .due-badge{color:#8A5200!important}',
    '.year-col{min-width:0!important;padding:0!important}',
    '.year-col>span{min-width:0!important;white-space:nowrap!important}',
    '[data-theme="dark"] .due-badge{color:var(--warn)!important}',
    '@media (max-width:400px){',
    '  .year-col{gap:2px!important}',
    '  .year-col>span:first-child{display:none!important}',
    '  .year-col>span:last-child{font-size:9px!important;max-width:none!important;overflow:visible!important}',
    '}'
  ].join('');
  const s = document.createElement('style'); s.id = 'extras18-css'; s.textContent = css; document.head.appendChild(s);

  function tune() {
    try {
      if (typeof view === 'undefined' || view !== 'reports') return;
      const names = (typeof MONTHS_AR !== 'undefined' && MONTHS_AR) || [];
      const narrow = window.innerWidth <= 400;
      const cols = document.querySelectorAll('.year-col');
      for (let i = 0; i < cols.length; i++) {
        const key = cols[i].getAttribute('data-key') || '';
        const m = Number(key.slice(5, 7));
        const sp = cols[i].lastElementChild;
        const amt = cols[i].firstElementChild;
        if (amt && amt !== sp) {
          const t = String(amt.textContent || '').trim();
          if (/ألف$/.test(t)) amt.textContent = t.replace(/\s*ألف$/, 'ك');
          else if (/مليون$/.test(t)) amt.textContent = t.replace(/\s*مليون$/, 'م');
        }
        if (!(m >= 1 && m <= 12) || !sp || !names[m - 1]) continue;
        const nm = String(names[m - 1]);
        sp.textContent = narrow && i % 2 === 1 ? '' : nm.slice(0, 3);
      }
    } catch (e) {}
  }

  const _r = render;
  render = function () { _r(); tune(); };
  window.addEventListener('resize', function () { try { tune(); } catch (e) {} });
})();

/* R44: ملخص نتائج البحث في شاشة العمليات + زر مسح البحث */
(function () {
  if (window.__X28) return; window.__X28 = 1;
  function fmt(n) { try { return num(n) + ' ج.م'; } catch (e) { return String(n); } }
  function summary() {
    try {
      var box = document.querySelector('#view .search');
      if (!box) return;
      var inp = document.getElementById('txSearch');
      var q = inp ? (inp.value || '').trim() : '';
      var line = document.getElementById('xSearchSum');
      if (!q) { if (line) line.remove(); return; }
      var rows = Array.prototype.slice.call(document.querySelectorAll('#view [data-act="edit-tx"]'));
      var exp = 0, inc = 0, n = 0;
      rows.forEach(function (r) {
        var t = state.tx.find(function (x) { return x.id === r.getAttribute('data-id'); });
        if (!t) return;
        n++;
        if (t.type === 'expense') exp += t.amount; else inc += t.amount;
      });
      var txt = n ? ('نتائج البحث: ' + pl(n, 'عملية', 'عمليتين', 'عمليات', 'عملية') + ' · مصروف ' + fmt(exp) + (inc > 0 ? ' · دخل ' + fmt(inc) : '')) : 'مفيش نتائج للبحث ده';
      if (!line) {
        line = document.createElement('div');
        line.id = 'xSearchSum';
        line.className = 'tiny muted';
        line.style.margin = '2px 2px 10px';
        box.parentNode.insertBefore(line, box.nextSibling);
      }
      line.textContent = txt;
      // زر مسح البحث عند عدم وجود نتائج
      var clearBtn = document.getElementById('xClearSearch');
      if (!n && !clearBtn) {
        clearBtn = document.createElement('button');
        clearBtn.id = 'xClearSearch';
        clearBtn.className = 'btn soft';
        clearBtn.setAttribute('data-act', 'x-clear-search');
        clearBtn.style.marginTop = '10px';
        clearBtn.style.minHeight = '44px';
        clearBtn.textContent = 'امسح البحث';
        line.parentNode.insertBefore(clearBtn, line.nextSibling);
      } else if (n && clearBtn) { clearBtn.remove(); }
    } catch (e) {}
  }
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t && t.id === 'txSearch') setTimeout(summary, 250);
  }, true);
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act="x-clear-search"]') : null;
    if (!el) return;
    e.preventDefault(); e.stopPropagation();
    var inp = document.getElementById('txSearch');
    if (inp) { inp.value = ''; try { txnFilter.q = ''; } catch (err) {} inp.dispatchEvent(new Event('input', { bubbles: true })); }
    if (typeof render === 'function') render();
  }, true);
  function arm() {
    var host = document.getElementById('view');
    if (!host) { setTimeout(arm, 120); return; }
    new MutationObserver(summary).observe(host, { childList: true });
    summary();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arm); else arm();
  window.X28_TEST = { summary: summary };
})();

/* R46: أرقام الفلوس تبان كاملة — المحافظ 2×2، أهدافك بسطر كامل، و"ج.م" ميتفصلش عن الرقم */
(function () {
  if (window.__X31) return; window.__X31 = 1;
  var css = [
    '.goals-strip .goal-mini .row:last-child{flex-wrap:wrap!important;row-gap:6px}',
    '.goals-strip .goal-mini .row:last-child>.tiny{flex:1 1 100%;white-space:normal!important;font-size:10px;line-height:1.4}',
    '.goals-strip .goal-mini .row:last-child>.btn{min-height:44px}',
    '[data-act="wallets"]>div.row:last-child{display:grid!important;grid-template-columns:1fr 1fr;gap:7px!important}',
    '[data-act="wallets"]>div.row:last-child>span{min-width:0}',
    '[data-act="wallets"]>div.row:last-child>span>b{display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '[data-act="wallets"]>div.row:last-child>span>span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.insight b{white-space:nowrap}',
    '@media (max-width:400px){',
    '  .donut-wrap{flex-direction:column!important;align-items:stretch!important;gap:12px!important}',
    '  .donut-wrap>.donut{margin:0 auto}',
    '  .legend-row .nm{white-space:normal!important;overflow:visible!important;text-overflow:clip!important;line-height:1.25}',
    '}'
  ].join('');
  var s = document.createElement('style'); s.id = 'extras18-r46'; s.textContent = css; document.head.appendChild(s);
})();

/* R47: أزرار الميزانية في سطر واحد + عنوان صف الإعدادات ميتقصّش */
(function () {
  if (window.__X32) return; window.__X32 = 1;
  var css = [
    '#view [data-act="smart-budget"],#view [data-act="edit-budget"]{white-space:nowrap!important;font-size:12.5px!important;padding:0 10px!important;min-height:44px!important;gap:6px!important}',
    '#view .setting .t1{white-space:normal!important;overflow:visible!important;text-overflow:clip!important;line-height:1.3}'
  ].join('');
  var s = document.createElement('style'); s.id = 'extras18-r47'; s.textContent = css; document.head.appendChild(s);
})();
