/* Comportamento offline: substitui o JavaScript do Moodle (que depende do servidor). */
(function () {
  'use strict';
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var targetOf = function (el) {
    var t = el.getAttribute('data-target') || el.getAttribute('href') || '';
    return t.charAt(0) === '#' && t.length > 1 ? document.getElementById(t.slice(1)) : null;
  };
  function setCollapse(panel, open) {
    if (!panel) return;
    panel.classList.toggle('show', open);
    $$('[data-toggle="collapse"]').forEach(function (b) {
      if (targetOf(b) === panel) {
        b.classList.toggle('collapsed', !open);
        b.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
    });
  }
  function syncToggleAll() {
    var all = document.getElementById('collapsesections');
    if (!all) return;
    var anyOpen = $$('.course-content-item-content.collapse').some(function (p) { return p.classList.contains('show'); });
    all.classList.toggle('collapsed', !anyOpen);
    all.setAttribute('aria-expanded', anyOpen ? 'true' : 'false');
  }
  function closeDropdowns(except) {
    $$('.dropdown-menu.show').forEach(function (m) {
      if (m === except) return;
      m.classList.remove('show');
      if (m.parentElement) m.parentElement.classList.remove('show');
      var t = m.parentElement && m.parentElement.querySelector('[data-toggle="dropdown"]');
      if (t) t.setAttribute('aria-expanded', 'false');
    });
  }
  function setDrawer(drawer, open) {
    if (!drawer) return;
    drawer.classList.toggle('show', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    var page = document.getElementById('page');
    var state = drawer.getAttribute('data-state');
    if (page && state) page.classList.toggle(state, open);
    var pref = drawer.getAttribute('data-preference');
    if (pref) document.body.classList.toggle(pref, open);
    var back = document.querySelector('[data-region="fixed-drawer-backdrop"], .drawer-backdrop');
    if (drawer.id === 'theme_boost-drawers-primary' && back) back.classList.toggle('show', open);
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-toggle], [data-toggler="drawers"]') : null;
    if (!el) {
      if (!(e.target.closest && e.target.closest('.dropdown-menu'))) closeDropdowns();
      return;
    }
    var kind = el.getAttribute('data-toggler') === 'drawers' ? 'drawers' : el.getAttribute('data-toggle');
    if (kind === 'collapse') {
      e.preventDefault();
      var p = targetOf(el);
      setCollapse(p, !(p && p.classList.contains('show')));
      syncToggleAll();
    } else if (kind === 'toggleall') {
      e.preventDefault();
      var open = el.classList.contains('collapsed');
      $$('.course-content-item-content.collapse').forEach(function (p) { setCollapse(p, open); });
      syncToggleAll();
    } else if (kind === 'dropdown') {
      e.preventDefault();
      var menu = el.parentElement && el.parentElement.querySelector('.dropdown-menu');
      if (!menu) return;
      var willOpen = !menu.classList.contains('show');
      closeDropdowns(menu);
      menu.classList.toggle('show', willOpen);
      el.parentElement.classList.toggle('show', willOpen);
      el.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    } else if (kind === 'tab') {
      e.preventDefault();
      var pane = targetOf(el);
      var list = el.closest('[role="tablist"], .nav');
      if (list) $$('[data-toggle="tab"]', list).forEach(function (t) {
        t.classList.remove('active'); t.setAttribute('aria-selected', 'false');
        var tp = targetOf(t); if (tp) tp.classList.remove('active', 'show');
      });
      el.classList.add('active'); el.setAttribute('aria-selected', 'true');
      if (pane) pane.classList.add('active', 'show');
    } else if (kind === 'drawers') {
      e.preventDefault();
      var d = document.getElementById(el.getAttribute('data-target'));
      var action = el.getAttribute('data-action');
      setDrawer(d, action === 'opendrawer' ? true : action === 'closedrawer' ? false : !(d && d.classList.contains('show')));
    }
  });

  /* Link do índice do curso: abre a seção de destino se estiver recolhida. */
  function openHash() {
    var h = location.hash;
    if (!/^#section-\d+$/.test(h)) return;
    var n = h.replace('#section-', '');
    setCollapse(document.getElementById('coursecontentcollapse' + n), true);
    syncToggleAll();
  }

  /* Menu principal: itens que não cabem na linha vão para "Mais", como no Moodle. */
  function layoutMoreMenus() {
    $$('nav.moremenu > ul').forEach(function (ul) {
      var more = ul.querySelector('[data-region="morebutton"]');
      var dd = more && more.querySelector('[data-region="moredropdown"]');
      if (!dd) return;
      $$('li', dd).forEach(function (li) {
        var a = li.querySelector('a'); if (a) { a.classList.remove('dropdown-item'); a.classList.add('nav-link'); }
        ul.insertBefore(li, more);
      });
      more.classList.add('d-none');
      var items = function () { return $$(':scope > li.nav-item:not([data-region="morebutton"])', ul); };
      var wraps = function () {
        var it = items(); if (!it.length) return false;
        var top = it[0].offsetTop;
        return it.some(function (li) { return li.offsetTop > top + 5; }) || more.offsetTop > top + 5;
      };
      var guard = 50;
      while (wraps() && items().length && guard--) {
        more.classList.remove('d-none');
        var last = items().pop();
        var a = last.querySelector('a'); if (a) { a.classList.remove('nav-link'); a.classList.add('dropdown-item'); }
        dd.insertBefore(last, dd.firstChild);
      }
    });
  }
  window.addEventListener('resize', layoutMoreMenus);
  layoutMoreMenus();
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDropdowns(); });
  window.addEventListener('hashchange', openHash);
  openHash();
  syncToggleAll();
  /* Telas que não foram copiadas: o clique não faz nada (não abre o AVA original). */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-sem-copia]');
    if (a) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  document.addEventListener('submit', function (e) { e.preventDefault(); }, true);
})();
/* Janela de notificações (arquivo separado). */
(function () {
  var atual = document.currentScript;
  if (!atual) return;
  var s = document.createElement('script');
  s.src = new URL('../../_recursos_AVA/notificacoes.js', atual.src).href;
  document.head.appendChild(s);
})();
