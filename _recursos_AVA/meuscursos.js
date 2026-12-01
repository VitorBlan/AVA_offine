/* "Meus cursos" offline: filtro, busca, ordenação, favoritos, ocultar e visões Cartão/Lista/Resumo.
   Todas as disciplinas copiadas são do 2º período e estão em andamento (AVA, 30/11/2026). */
(function () {
  'use strict';
  var bloco = document.querySelector('.block_myoverview');
  if (!bloco) return;
  var visao = bloco.querySelector('[data-region="courses-view"]');
  var pagina = visao && visao.querySelector('[data-region="paged-content-page"]');
  if (!pagina) return;

  var todos = function (sel, raiz) { return Array.prototype.slice.call((raiz || bloco).querySelectorAll(sel)); };
  var modelos = todos('[data-region="course-content"]', pagina).map(function (c) {
    return { id: c.dataset.courseId, no: c.cloneNode(true),
      nome: c.querySelector('.multiline').textContent.trim(),
      favorito: !c.querySelector('[data-region="is-favourite"]').classList.contains('hidden') };
  });

  var CHAVE = 'ava-offline-meuscursos';
  var ULTIMO = 'ul.timeaccess desc';
  /* Ordem de último acesso lida no AVA em 30/11/2026; aberturas feitas aqui passam para a frente. */
  var ORDEM_AVA = ['6263', '6266', '6264', '6265', '6267', '6262'];
  var estado = { filtro: 'favourites', visao: 'card', ordem: ULTIMO, favoritos: {}, ocultos: {}, acessos: {} };
  try {
    var salvo = JSON.parse(localStorage.getItem(CHAVE));
    if (salvo) Object.keys(estado).forEach(function (k) { if (salvo[k] !== undefined) estado[k] = salvo[k]; });
  } catch (e) {}
  function guardar() { try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (e) {} }
  function favorito(m) { return m.id in estado.favoritos ? estado.favoritos[m.id] : m.favorito; }
  function semAcento(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }

  var busca = bloco.querySelector('input[data-action="search"]');
  var limpar = bloco.querySelector('[data-action="clearsearch"]');

  function el(tag, classe, texto) {
    var n = document.createElement(tag);
    if (classe) n.className = classe;
    if (texto !== undefined) n.textContent = texto;
    return n;
  }

  function ordenar(lista) {
    return lista.slice().sort(function (a, b) {
      if (estado.ordem === 'fullname') return a.nome.localeCompare(b.nome, 'pt-BR');
      return (estado.acessos[b.id] || 0) - (estado.acessos[a.id] || 0) ||
        ORDEM_AVA.indexOf(a.id) - ORDEM_AVA.indexOf(b.id);
    });
  }

  function escolhidos() {
    var termo = semAcento(busca ? busca.value.trim() : '');
    /* Como no Moodle, a busca percorre todas as disciplinas, sem considerar o filtro. */
    if (termo) return modelos.filter(function (m) { return semAcento(m.nome).indexOf(termo) >= 0; });
    return modelos.filter(function (m) {
      var oculto = !!estado.ocultos[m.id];
      switch (estado.filtro) {
        case 'hidden': return oculto;
        case 'favourites': return !oculto && favorito(m);
        case 'future':
        case 'past': return false;
        default: return !oculto;
      }
    });
  }

  /* Estrela e opções do menu "..." de acordo com o estado atual. */
  function ajustar(no, m) {
    no.querySelector('[data-region="is-favourite"]').classList.toggle('hidden', !favorito(m));
    var vis = { 'add-favourite': !favorito(m), 'remove-favourite': favorito(m),
      'show-course': !!estado.ocultos[m.id], 'hide-course': !estado.ocultos[m.id] };
    Object.keys(vis).forEach(function (acao) {
      var a = no.querySelector('[data-action="' + acao + '"]');
      if (a) a.classList.toggle('hidden', !vis[acao]);
    });
    return no;
  }

  /* Lista e Resumo: uma linha por disciplina, reaproveitando as partes do cartão. */
  function linha(m, resumo) {
    var cartao = m.no.cloneNode(true);
    var li = el('li', 'list-group-item course-listitem ava-linha');
    li.dataset.region = 'course-content';
    li.dataset.courseId = m.id;
    if (resumo) {
      /* As capas do tema são aplicadas por ".dashboard-card[data-course-id] .dashboard-card-img". */
      var capa = el('div', 'dashboard-card ava-capa');
      capa.dataset.courseId = m.id;
      var foto = el('a', 'dashboard-card-img ava-foto');
      foto.href = cartao.querySelector('a').getAttribute('href');
      foto.tabIndex = -1;
      foto.style.backgroundImage = cartao.querySelector('.card-img').style.backgroundImage;
      capa.appendChild(foto);
      li.appendChild(capa);
    }
    var info = el('div', 'ava-info');
    info.appendChild(cartao.querySelector('a.coursename'));
    var categoria = cartao.querySelector('.categoryname');
    if (categoria) info.appendChild(el('div', 'text-muted muted', categoria.textContent.trim()));
    li.appendChild(info);
    var menu = cartao.querySelector('.coursemenubtn');
    if (menu) li.appendChild(menu.parentElement);
    return li;
  }

  function desenhar() {
    var lista = ordenar(escolhidos());
    pagina.textContent = '';
    visao.dataset.display = estado.visao;
    visao.dataset.grouping = estado.filtro;
    visao.dataset.sort = estado.ordem;
    if (!lista.length) {
      pagina.appendChild(el('p', 'text-center text-muted py-5 ava-vazio', 'Nenhum curso'));
    } else if (estado.visao === 'card') {
      var deck = el('div', 'card-deck dashboard-card-deck');
      deck.dataset.region = 'card-deck';
      deck.setAttribute('role', 'list');
      lista.forEach(function (m) { deck.appendChild(ajustar(m.no.cloneNode(true), m)); });
      pagina.appendChild(deck);
    } else {
      var ul = el('ul', 'list-group');
      lista.forEach(function (m) { ul.appendChild(ajustar(linha(m, estado.visao === 'summary'), m)); });
      pagina.appendChild(ul);
    }
    rotulo('grouping', 'groupingdropdown', estado.filtro);
    rotulo('display', 'displaydropdown', estado.visao);
    rotulo('sort', 'sortingdropdown', estado.ordem);
  }

  function itensDe(tipo) {
    return todos(tipo === 'display' ? '[data-display-option="display"]' : '[data-filter="' + tipo + '"]');
  }
  function rotulo(tipo, idBotao, valor) {
    var botao = bloco.querySelector('#' + idBotao);
    itensDe(tipo).forEach(function (a) {
      var ativo = a.dataset.value === valor;
      if (ativo) {
        a.setAttribute('aria-current', 'true');
        if (botao) botao.querySelector('[data-active-item-text]').textContent = a.textContent.trim();
      } else a.removeAttribute('aria-current');
    });
  }
  function fecharMenus() {
    todos('.dropdown-menu.show').forEach(function (menu) {
      menu.classList.remove('show');
      menu.parentElement.classList.remove('show');
      var b = menu.parentElement.querySelector('[data-toggle="dropdown"]');
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  }

  bloco.addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-filter="grouping"], [data-filter="sort"], [data-display-option="display"], [data-action]');
    if (!a || !bloco.contains(a)) return;
    var acao = a.dataset.action, id = a.dataset.courseId;
    if (a.dataset.filter === 'grouping') {
      estado.filtro = a.dataset.value;
      if (busca) busca.value = '';
      if (limpar) limpar.classList.add('d-none');
    } else if (a.dataset.displayOption === 'display') estado.visao = a.dataset.value;
    else if (a.dataset.filter === 'sort') estado.ordem = a.dataset.value;
    else if (acao === 'add-favourite' || acao === 'remove-favourite') estado.favoritos[id] = acao === 'add-favourite';
    else if (acao === 'hide-course') estado.ocultos[id] = true;
    else if (acao === 'show-course') delete estado.ocultos[id];
    else if (acao === 'clearsearch') {
      busca.value = '';
      limpar.classList.add('d-none');
      busca.focus();
    } else return;
    ev.preventDefault();
    fecharMenus();
    guardar();
    desenhar();
  });
  /* Registra a abertura de uma disciplina para a ordenação por último acesso. */
  pagina.addEventListener('click', function (ev) {
    var link = ev.target.closest('a[href$="index.html"], a[href*="index.html?"]');
    var item = link && link.closest('[data-course-id]');
    if (!item) return;
    estado.acessos[item.dataset.courseId] = Date.now();
    guardar();
  });
  window.addEventListener('pageshow', function (ev) { if (ev.persisted) desenhar(); });

  if (busca) {
    busca.removeAttribute('tabindex');
    busca.addEventListener('input', function () {
      if (limpar) limpar.classList.toggle('d-none', !busca.value);
      desenhar();
    });
    busca.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') ev.preventDefault(); });
  }
  todos('#groupingdropdown, #sortingdropdown, #displaydropdown, [data-filter], [data-display-option="display"], input, button').forEach(function (n) {
    n.removeAttribute('data-aria-hidden-tab-index');
    if (n.getAttribute('tabindex') === '-1') n.removeAttribute('tabindex');
  });

  var estilo = el('style');
  estilo.textContent =
    '.block_myoverview .ava-linha{display:flex;gap:16px;align-items:center;background:transparent;color:inherit}' +
    '.block_myoverview .ava-capa{display:contents}' +
    '.block_myoverview .ava-linha .ava-foto{display:block;flex:0 0 160px;height:90px;border-radius:8px;background-size:cover;background-position:center}' +
    '.block_myoverview .ava-info{flex:1;min-width:0}' +
    '@media (max-width:575px){.block_myoverview .ava-linha .ava-foto{display:none}}';
  document.head.appendChild(estilo);
  desenhar();
})();
