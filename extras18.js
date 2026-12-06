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
