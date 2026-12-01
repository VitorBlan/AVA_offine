/* Calendário funcional do AVA offline: navegação, eventos, filtro e eventos pessoais. */
(function () {
  'use strict';
  var base = window.AVA_CALENDARIO;
  var blocos = document.querySelectorAll('[data-block="calendar_month"], [data-block="calendar_upcoming"]');
  if (!base || !blocos.length) return;

  var MESES = 'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(' ');
  var DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  var CHAVE = 'ava-offline-eventos';
  var hoje = new Date();
  var estado = { ano: hoje.getFullYear(), mes: hoje.getMonth(), curso: '1' };
  var pessoais = [];
  try { pessoais = JSON.parse(localStorage.getItem(CHAVE)) || []; } catch (e) {}

  function el(tag, classe, texto) {
    var n = document.createElement(tag);
    if (classe) n.className = classe;
    if (texto !== undefined) n.textContent = texto;
    return n;
  }
  function dois(n) { return (n < 10 ? '0' : '') + n; }
  function chaveDia(d) { return d.getFullYear() + '-' + dois(d.getMonth() + 1) + '-' + dois(d.getDate()); }
  function quando(e) { return new Date(e.d + 'T' + (e.h || '00:00') + ':00'); }
  function porExtenso(d) { return DIAS[d.getDay()] + ', ' + d.getDate() + ' ' + MESES[d.getMonth()]; }
  function eventos() {
    return base.eventos.concat(pessoais).filter(function (e) {
      return estado.curso === '1' || String(e.c) === estado.curso;
    }).sort(function (a, b) { return (a.d + a.h).localeCompare(b.d + b.h); });
  }
  function guardar() {
    try { localStorage.setItem(CHAVE, JSON.stringify(pessoais)); return true; } catch (e) { return false; }
  }

  function linkEvento(e, classe) {
    var a = el('a', classe);
    a.href = e.url ? '../' + e.url : '#';
    a.title = e.t;
    if (!e.url) a.addEventListener('click', function (ev) { ev.preventDefault(); abrirDia(e.d); });
    return a;
  }

  /* ---------- Janelas ---------- */
  var estilo = el('style');
  estilo.textContent =
    '.ava-cal-dlg{border:1px solid var(--colorNeutralStroke2,#ccc);border-radius:8px;padding:20px;width:min(480px,92vw);' +
    'background:var(--colorNeutralBackground1,#fff);color:var(--colorNeutralForeground1,#1d2125)}' +
    '.ava-cal-dlg::backdrop{background:rgba(0,0,0,.45)}' +
    '.ava-cal-dlg h5{text-transform:none;margin-bottom:12px}.ava-cal-dlg h5:first-letter{text-transform:uppercase}' +
    '.ava-cal-dlg label{display:block;margin:8px 0 2px}.ava-cal-dlg input,.ava-cal-dlg select{width:100%}' +
    '.ava-cal-dlg .ava-cal-item{border-top:1px solid var(--colorNeutralStroke2,#ddd);padding:8px 0}' +
    '.ava-cal-dlg .ava-cal-acoes{display:flex;gap:8px;justify-content:flex-end;margin-top:14px}' +
    '.ava-cal-hoje{clear:both;width:100%;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin:8px 0}' +
    '.calendartable td.today{box-shadow:inset 0 0 0 2px #007a2f}' +
    '.calendartable td.today .day-number-circle{display:inline-flex;align-items:center;justify-content:center;' +
    'width:2em!important;height:2em!important;line-height:1;padding:0!important;white-space:nowrap;border-radius:50%;background:#007a2f}' +
    '.calendartable td.today .day-number{font-weight:700;padding:0!important;width:auto!important}' +
    /* Bloco lateral: o ponto de "há evento" fica abaixo do círculo, não sobre o número. */
    '.calendartable td.today.hasevent .day-number::before{color:#007a2f!important;bottom:-.75em!important}' +
    '.calendartable .calendar_event_user{background-color:#6f42c1!important}';
  document.head.appendChild(estilo);

  function janela(titulo) {
    var d = el('dialog', 'ava-cal-dlg');
    d.appendChild(el('h5', '', titulo));
    d.addEventListener('close', function () { d.remove(); });
    d.addEventListener('click', function (ev) { if (ev.target === d) d.close(); });
    document.body.appendChild(d);
    return d;
  }
  function botao(texto, classe, acao) {
    var b = el('button', 'btn ' + classe, texto);
    b.type = 'button';
    b.addEventListener('click', acao);
    return b;
  }
  function abrirDia(dia) {
    var d = janela(porExtenso(new Date(dia + 'T12:00:00')));
    var lista = eventos().filter(function (e) { return e.d === dia; });
    if (!lista.length) d.appendChild(el('p', '', 'Sem eventos neste dia.'));
    lista.forEach(function (e) {
      var item = el('div', 'ava-cal-item');
      if (e.url) {
        var a = linkEvento(e);
        a.textContent = e.t;
        item.appendChild(a);
      } else item.appendChild(el('strong', '', e.t));
      item.appendChild(el('div', 'small', e.h + ' · ' + (base.cursos[e.c] || 'Evento pessoal')));
      if (e.pessoal) item.appendChild(botao('Excluir', 'btn-link p-0', function () {
        pessoais = pessoais.filter(function (p) { return p.id !== e.pessoal; });
        guardar(); d.close(); desenhar();
      }));
      d.appendChild(item);
    });
    var acoes = el('div', 'ava-cal-acoes');
    acoes.appendChild(botao('Novo evento', 'btn-secondary', function () { d.close(); novoEvento(dia); }));
    acoes.appendChild(botao('Fechar', 'btn-primary', function () { d.close(); }));
    d.appendChild(acoes);
    d.showModal();
  }
  function novoEvento(dia) {
    var d = janela('Novo evento');
    var form = el('form');
    function campo(rotulo, entrada) {
      var l = el('label', '', rotulo);
      entrada.classList.add('form-control');
      l.appendChild(entrada);
      form.appendChild(l);
      return entrada;
    }
    function input(tipo, valor) {
      var i = el('input');
      i.type = tipo; i.value = valor || ''; i.required = true;
      return i;
    }
    var titulo = campo('Título do evento', input('text'));
    titulo.maxLength = 120;
    var data = campo('Data', input('date', dia || chaveDia(new Date())));
    var hora = campo('Hora', input('time', '23:59'));
    var curso = campo('Disciplina', el('select'));
    curso.add(new Option('Nenhuma (evento pessoal)', '0'));
    Object.keys(base.cursos).forEach(function (id) { curso.add(new Option(base.cursos[id], id)); });
    form.appendChild(el('p', 'small mt-2', 'O evento fica salvo somente neste navegador.'));
    var acoes = el('div', 'ava-cal-acoes');
    acoes.appendChild(botao('Cancelar', 'btn-secondary', function () { d.close(); }));
    var salvar = el('button', 'btn btn-primary', 'Salvar');
    salvar.type = 'submit';
    acoes.appendChild(salvar);
    form.appendChild(acoes);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!titulo.value.trim()) return;
      var id = String(Date.now());
      pessoais.push({ id: id, pessoal: id, c: Number(curso.value), d: data.value, h: hora.value, t: titulo.value.trim() });
      if (!guardar()) window.alert('O navegador não permitiu salvar; o evento ficará apenas até a página ser fechada.');
      estado.ano = Number(data.value.slice(0, 4));
      estado.mes = Number(data.value.slice(5, 7)) - 1;
      d.close(); desenhar();
    });
    d.appendChild(form);
    d.showModal();
    titulo.focus();
  }

  /* ---------- Mês ---------- */
  function celula(ano, mes, dia, lista) {
    var data = new Date(ano, mes, dia), chave = chaveDia(data);
    var td = el('td', 'day text-sm-center text-md-left clickable');
    if (lista.length) td.classList.add('hasevent');
    if (chave === chaveDia(new Date())) td.classList.add('today');
    td.dataset.day = dia;
    var rotulo = (lista.length || 'Sem') + (lista.length === 1 ? ' evento, ' : ' eventos, ') + porExtenso(data);
    function numero() {
      var a = el('a', 'aalink day');
      a.href = '#';
      a.setAttribute('aria-label', rotulo);
      var circulo = el('span', 'day-number-circle');
      var num = el('span', 'day-number', dia);
      /* Estilo direto: os temas pintam os links com !important. */
      if (td.classList.contains('today')) num.style.setProperty('color', '#fff', 'important');
      circulo.appendChild(num);
      a.appendChild(circulo);
      return a;
    }
    var grande = el('div', 'd-none d-md-block hidden-phone text-xs-center');
    grande.appendChild(numero());
    if (lista.length) {
      var conteudo = el('div'), ul = el('ul');
      conteudo.dataset.region = 'day-content';
      lista.forEach(function (e) {
        var li = el('li');
        li.dataset.region = 'event-item';
        var a = linkEvento(e);
        a.appendChild(el('span', 'calendar-circle ' + (e.c ? 'calendar_event_course' : 'calendar_event_user'), ' '));
        a.appendChild(el('span', 'eventname', e.t));
        li.appendChild(a);
        ul.appendChild(li);
      });
      conteudo.appendChild(ul);
      grande.appendChild(conteudo);
    }
    var pequeno = el('div', 'd-md-none hidden-desktop hidden-tablet');
    pequeno.appendChild(numero());
    td.appendChild(grande);
    td.appendChild(pequeno);
    td.addEventListener('click', function (ev) {
      var a = ev.target.closest('a');
      if (a && a.closest('[data-region="event-item"]')) return;
      ev.preventDefault();
      abrirDia(chave);
    });
    return td;
  }

  function desenharMes(bloco) {
    var tabela = bloco.querySelector('table.calendartable');
    if (!tabela) return;
    var ano = estado.ano, mes = estado.mes;
    bloco.querySelector('.calendar-controls .current').textContent = MESES[mes] + ' ' + ano;
    [['previous', -1], ['next', 1]].forEach(function (par) {
      var a = bloco.querySelector('.calendar-controls .arrow_link.' + par[0]);
      var alvo = new Date(ano, mes + par[1], 1);
      a.querySelector('.arrow_text').textContent = MESES[alvo.getMonth()];
    });
    var barra = bloco.querySelector('.ava-cal-hoje');
    if (!barra) {
      barra = el('div', 'ava-cal-hoje');
      barra.appendChild(el('strong'));
      barra.appendChild(botao('Hoje', 'btn-secondary btn-sm', function () {
        var d = new Date();
        estado.ano = d.getFullYear(); estado.mes = d.getMonth();
        desenhar();
      }));
      tabela.parentNode.insertBefore(barra, tabela);
    }
    var agora = new Date();
    barra.firstChild.textContent = 'Hoje é ' + DIAS[agora.getDay()] + ', ' + agora.getDate() + ' de ' +
      MESES[agora.getMonth()] + ' de ' + agora.getFullYear();
    var porDia = {};
    eventos().forEach(function (e) { (porDia[e.d] = porDia[e.d] || []).push(e); });
    var corpo = el('tbody');
    var inicio = new Date(ano, mes, 1).getDay(), total = new Date(ano, mes + 1, 0).getDate();
    var linha;
    for (var i = 0; i < Math.ceil((inicio + total) / 7) * 7; i++) {
      if (i % 7 === 0) { linha = el('tr'); linha.dataset.region = 'month-view-week'; corpo.appendChild(linha); }
      var dia = i - inicio + 1;
      if (dia < 1 || dia > total) linha.appendChild(el('td', 'dayblank', ' '));
      else linha.appendChild(celula(ano, mes, dia, porDia[ano + '-' + dois(mes + 1) + '-' + dois(dia)] || []));
    }
    tabela.replaceChild(corpo, tabela.tBodies[0]);
  }

  /* ---------- Próximos eventos ---------- */
  function desenharProximos(bloco) {
    var caixa = bloco.querySelector('.calendarwrapper');
    if (!caixa) return;
    var modelo = bloco.querySelector('img.icon');
    var icone = bloco.avaIcone || (modelo && modelo.getAttribute('src'));
    bloco.avaIcone = icone;
    var agora = new Date(), amanha = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 1);
    var lista = base.eventos.concat(pessoais).filter(function (e) { return quando(e) >= agora; })
      .sort(function (a, b) { return quando(a) - quando(b); }).slice(0, 10);
    caixa.textContent = '';
    if (!lista.length) caixa.appendChild(el('p', '', 'Não há nenhum evento próximo'));
    lista.forEach(function (e) {
      var item = el('div', 'event d-flex border-bottom pt-2 pb-3');
      item.dataset.region = 'event-item';
      var marca = el('div', 'activityiconcontainer small assessment courseicon mr-3');
      if (icone) { var img = el('img', 'icon'); img.src = icone; img.alt = ''; marca.appendChild(img); }
      var texto = el('div', 'overflow-auto'), h = el('h6', 'd-flex mb-1'), a = linkEvento(e, 'text-truncate');
      a.textContent = e.t;
      h.appendChild(a);
      var d = quando(e);
      var dia = chaveDia(d) === chaveDia(agora) ? 'Hoje' : chaveDia(d) === chaveDia(amanha) ? 'Amanhã' : porExtenso(d);
      texto.appendChild(h);
      texto.appendChild(el('div', 'date small', dia + ', ' + e.h));
      item.appendChild(marca);
      item.appendChild(texto);
      caixa.appendChild(item);
    });
  }

  function desenhar() {
    Array.prototype.forEach.call(blocos, function (b) {
      if (b.dataset.block === 'calendar_month') desenharMes(b); else desenharProximos(b);
    });
  }

  /* ---------- Controles da página ---------- */
  function ativar(n) {
    ['data-sem-copia', 'tabindex', 'data-aria-hidden-tab-index'].forEach(function (a) { n.removeAttribute(a); });
  }
  function irParaMes(ev) {
    ev.preventDefault();
    var m = document.querySelector('[data-block="calendar_month"]');
    if (m) m.scrollIntoView({ behavior: 'smooth' });
  }
  Array.prototype.forEach.call(blocos, function (bloco) {
    Array.prototype.forEach.call(bloco.querySelectorAll('select, button, .calendar-controls a'), ativar);
    [['previous', -1], ['next', 1]].forEach(function (par) {
      var a = bloco.querySelector('.calendar-controls .arrow_link.' + par[0]);
      if (!a) return;
      a.href = '#';
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        var alvo = new Date(estado.ano, estado.mes + par[1], 1);
        estado.ano = alvo.getFullYear(); estado.mes = alvo.getMonth();
        desenhar();
      });
    });
    var filtro = bloco.querySelector('select.cal_courses_flt');
    if (filtro) {
      filtro.textContent = '';
      filtro.add(new Option('Todos os cursos', '1'));
      Object.keys(base.cursos).forEach(function (id) { filtro.add(new Option(base.cursos[id], id)); });
      filtro.addEventListener('change', function () { estado.curso = filtro.value; desenhar(); });
    }
    var novo = bloco.querySelector('[data-action="new-event-button"]');
    if (novo) novo.addEventListener('click', function () { novoEvento(); });
    Array.prototype.forEach.call(bloco.querySelectorAll('.footer a'), function (a) {
      if (!/Calendário completo|Ir para o calendário/.test(a.textContent)) return;
      ativar(a);
      a.href = '#';
      a.addEventListener('click', irParaMes);
    });
  });
  desenhar();

  /* Virada do dia: acompanha o relógio do computador sem precisar recarregar. */
  var diaDesenhado = new Date();
  function conferirDia() {
    var d = new Date();
    var mudou = chaveDia(d) !== chaveDia(diaDesenhado);
    if (mudou && estado.ano === diaDesenhado.getFullYear() && estado.mes === diaDesenhado.getMonth()) {
      estado.ano = d.getFullYear(); estado.mes = d.getMonth();
    }
    diaDesenhado = d;
    /* A lista de próximos eventos também muda quando um horário passa. */
    if (mudou) desenhar();
    else Array.prototype.forEach.call(blocos, function (b) {
      if (b.dataset.block === 'calendar_upcoming') desenharProximos(b);
    });
  }
  window.setInterval(conferirDia, 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) conferirDia(); });
})();
