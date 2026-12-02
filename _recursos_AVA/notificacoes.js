/* Janela de notificações do AVA offline (dados copiados do AVA em 30/11/2026). */
(function () {
  'use strict';
  var NOTIFICACOES = [
    { id: 2710716, t: 'Você enviou sua tarefa para Avaliação prática de Redes de Computadores',
      quando: '2026-11-27T22:43:00', aproximado: true, lida: true, url: 'RedesDeComputadores_offline/paginas/assign_199470.html' },
    { id: 2701690, t: 'Você enviou sua tarefa para Atividade ES-04 — UML',
      quando: '2026-11-04T19:02:00', lida: true, url: 'EngenhariaDeSoftware_offline/paginas/assign_198908.html' }
  ];
  var CHAVE = 'ava-offline-notificacoes-lidas';
  var script = document.currentScript;
  var raiz = new URL('../', script.src);

  function iniciar() {
    var regiao = document.querySelector('.popover-region-notifications');
    if (!regiao || regiao.dataset.avaAtiva) return;
    regiao.dataset.avaAtiva = '1';
    var botao = regiao.querySelector('[data-region="popover-region-toggle"]');
    var painel = regiao.querySelector('[data-region="popover-region-container"]');
    var lista = regiao.querySelector('[data-region="all-notifications"]');
    var vazio = regiao.querySelector('[data-region="empty-message"]');
    var contador = regiao.querySelector('[data-region="count-container"]');
    if (!botao || !painel || !lista) return;

    var lidas = [];
    try { lidas = JSON.parse(localStorage.getItem(CHAVE)) || []; } catch (e) {}
    function foiLida(n) { return n.lida || lidas.indexOf(n.id) >= 0; }
    function marcar(ids) {
      ids.forEach(function (id) { if (lidas.indexOf(id) < 0) lidas.push(id); });
      try { localStorage.setItem(CHAVE, JSON.stringify(lidas)); } catch (e) {}
      desenhar();
    }

    function el(tag, classe, texto) {
      var n = document.createElement(tag);
      if (classe) n.className = classe;
      if (texto !== undefined) n.textContent = texto;
      return n;
    }
    function plural(n, um, varios) { return n + ' ' + (n === 1 ? um : varios); }
    function haQuanto(iso) {
      var min = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
      if (min < 1) return 'agora';
      if (min < 60) return plural(min, 'minuto', 'minutos') + ' atrás';
      var horas = Math.floor(min / 60);
      if (horas < 24) return plural(horas, 'hora', 'horas') + (min % 60 ? ' ' + plural(min % 60, 'minuto', 'minutos') : '') + ' atrás';
      var dias = Math.floor(horas / 24);
      return plural(dias, 'dia', 'dias') + (horas % 24 ? ' ' + plural(horas % 24, 'hora', 'horas') : '') + ' atrás';
    }

    /* Janela "Ver notificação completa" / "Mostrar todos" */
    function janela(titulo, itens) {
      var d = el('dialog', 'ava-notif-dlg');
      d.appendChild(el('h5', '', titulo));
      itens.forEach(function (n) {
        var bloco = el('div', 'ava-notif-bloco');
        bloco.appendChild(el('strong', '', n.t));
        var data = new Date(n.quando);
        bloco.appendChild(el('div', 'small', (n.aproximado ? 'Por volta de ' : '') +
          data.toLocaleString('pt-BR', { dateStyle: 'full', timeStyle: 'short' })));
        if (n.url) {
          var a = el('a', '', 'Abrir a atividade');
          a.href = new URL(n.url, raiz).href;
          bloco.appendChild(a);
        } else bloco.appendChild(el('div', 'small', 'Esta atividade não está na cópia offline.'));
        d.appendChild(bloco);
      });
      if (!itens.length) d.appendChild(el('p', '', 'Você não tem nenhuma notificação'));
      var fechar = el('button', 'btn btn-primary ava-notif-fechar', 'Fechar');
      fechar.type = 'button';
      fechar.addEventListener('click', function () { d.close(); });
      d.appendChild(fechar);
      d.addEventListener('close', function () { d.remove(); });
      d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
      document.body.appendChild(d);
      abrir(false);
      d.showModal();
    }

    function desenhar() {
      lista.textContent = '';
      NOTIFICACOES.forEach(function (n) {
        var item = el('div', 'content-item-container notification' + (foiLida(n) ? '' : ' unread'));
        item.setAttribute('role', 'listitem');
        var link = el('a', 'context-link');
        link.href = n.url ? new URL(n.url, raiz).href : '#';
        var corpo = el('div', 'content-item-body');
        var imagem = el('div', 'notification-image');
        imagem.appendChild(el('i', 'icon fa fa-upload fa-fw'));
        corpo.appendChild(imagem);
        corpo.appendChild(el('div', 'notification-message', n.t));
        link.appendChild(corpo);
        var rodape = el('div', 'content-item-footer');
        rodape.appendChild(el('div', 'timestamp', haQuanto(n.quando)));
        link.appendChild(rodape);
        link.addEventListener('click', function (e) {
          marcar([n.id]);
          if (!n.url) { e.preventDefault(); e.stopPropagation(); janela('Notificação', [n]); }
        });
        var completa = el('a', 'view-more', 'Ver notificação completa');
        completa.href = '#';
        completa.addEventListener('click', function (e) {
          e.preventDefault(); e.stopPropagation();
          marcar([n.id]);
          janela('Notificação', [n]);
        });
        item.appendChild(link);
        item.appendChild(completa);
        lista.appendChild(item);
      });
      if (vazio) vazio.style.display = NOTIFICACOES.length ? 'none' : 'block';
      var novas = NOTIFICACOES.filter(function (n) { return !foiLida(n); }).length;
      if (contador) { contador.textContent = novas; contador.classList.toggle('hidden', !novas); }
      botao.setAttribute('aria-label', 'Mostrar janela de notificações' + (novas ? ' com ' + plural(novas, 'nova', 'novas') : ''));
    }

    function abrir(sim) {
      regiao.classList.toggle('collapsed', !sim);
      painel.setAttribute('aria-expanded', sim ? 'true' : 'false');
      painel.setAttribute('aria-hidden', sim ? 'false' : 'true');
      if (sim) desenhar();
    }
    function aberto() { return !regiao.classList.contains('collapsed'); }

    botao.removeAttribute('data-aria-hidden-tab-index');
    botao.setAttribute('tabindex', '0');
    botao.style.cursor = 'pointer';
    botao.addEventListener('click', function (e) { e.preventDefault(); abrir(!aberto()); });
    botao.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(!aberto()); }
    });
    document.addEventListener('click', function (e) { if (aberto() && !regiao.contains(e.target)) abrir(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') abrir(false); });

    var todas = regiao.querySelector('[data-action="mark-all-read"]');
    if (todas) todas.addEventListener('click', function (e) {
      e.preventDefault();
      marcar(NOTIFICACOES.map(function (n) { return n.id; }));
    });
    var verTodos = regiao.querySelector('.see-all-link');
    if (verTodos) {
      ['data-sem-copia', 'tabindex', 'data-aria-hidden-tab-index'].forEach(function (a) { verTodos.removeAttribute(a); });
      verTodos.href = '#';
      verTodos.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); janela('Notificações', NOTIFICACOES); });
    }

    var estilo = el('style');
    estilo.textContent =
      '.popover-region-notifications .loading-icon{display:none!important}' +
      ':root[data-ava-theme=dark] .popover-region-notifications a:not(:hover),:root[data-ava-theme=dark] .popover-region-notifications a:not(:hover) div{color:var(--colorBrandForegroundLink)!important}' +
      ':root[data-ava-theme=dark] .popover-region-notifications .popover-region-container,:root[data-ava-theme=dark] .popover-region-notifications .popover-region-container div:not(.notification-image){background-color:var(--colorNeutralBackground1)!important}' +
      ':root[data-ava-theme=dark] .popover-region-notifications .popover-region-header-text,:root[data-ava-theme=dark] .popover-region-notifications .timestamp{color:var(--colorNeutralForeground1)!important}' +
      '.popover-region-notifications .notification-image{flex:0 0 28px;font-size:18px}' +
      '.popover-region-notifications .content-item-body{display:flex;gap:8px;align-items:flex-start}' +
      '.popover-region-notifications .content-item-container{border-bottom:1px solid var(--colorNeutralStroke2,#dee2e6);padding:6px 8px}' +
      '.popover-region-notifications a.context-link{display:block;text-decoration:none}' +
      '.popover-region-notifications .content-item-footer{padding-left:36px}' +
      '.popover-region-notifications a.view-more{display:block;text-align:right;font-size:.85em}' +
      '.ava-notif-dlg{border:1px solid var(--colorNeutralStroke2,#ccc);border-radius:8px;padding:20px;width:min(520px,92vw);' +
      'background:var(--colorNeutralBackground1,#fff);color:var(--colorNeutralForeground1,#1d2125)}' +
      '.ava-notif-dlg::backdrop{background:rgba(0,0,0,.45)}' +
      '.ava-notif-bloco{border-top:1px solid var(--colorNeutralStroke2,#ddd);padding:10px 0}' +
      '.ava-notif-fechar{display:block;margin:8px 0 0 auto}';
    document.head.appendChild(estilo);
    desenhar();
    abrir(false);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
