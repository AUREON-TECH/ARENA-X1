'use strict';
/* ARENA X1 — melhorias 20/12/2026 (aprovadas pelo Raphael):
   1) carimbo "dados até DD/MM/AAAA" no ranking + aviso de base anterior;
   2) cards do top 10 no celular (tabela completa continua no desktop);
   3) checklist de fechamento 31/12 na Gestão (salvo neste aparelho);
   4) simulador de cancelamento na Gestão (não altera a base oficial).
   Não muda números oficiais nem regras: VGV líquido, cancelamentos fora
   e visíveis no individual, falta só em 31/12, pessoa somada independente
   da sala. */
(function () {
  var LATEST_PREPARED = '2026-12-19'; // base dos CSVs de 20/12, conferida
  var CHECK_KEY = 'arena-x1-checklist-3112-v1';
  var CHECK_ITEMS = [
    ['importar', 'Importar os CSVs finais das salas (DREAMS, ROMANTIC e SALA CAPITAL) em Gestão → Atualizar resultados'],
    ['cancelamentos', 'Conferir os cancelamentos: todo contrato cancelado fora do VGV, do XP e do ranking'],
    ['faltas', 'Lançar os descontos de falta — só em 31/12, de uma vez (lista levantada durante a semana)'],
    ['entrada', 'Entrada efetiva dos closers lançada pelo Luis'],
    ['lista37', 'Fechar a lista oficial dos 37 participantes e a função oficial de quem aparece em duas'],
    ['capital', 'Arquivo completo da SALA CAPITAL (6 casais confirmados)'],
    ['homologar', 'Homologar o resultado final e anunciar o vencedor da BMW X1']
  ];

  var css = document.createElement('style');
  css.textContent = [
    '.data-stamp{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0 10px}',
    '.data-stamp .stamp{display:inline-block;padding:6px 12px;border-radius:999px;border:1px solid #d5a957;background:#302716;color:#ffe3a2;font-weight:700;font-size:13px}',
    '.data-stamp .stamp-warn{border-color:#b3543f;background:#3a211a;color:#ffc9b8}',
    '.data-stamp small{color:#adbfda;font-size:12px}',
    '#mobileTop10{display:none}',
    '@media(max-width:720px){',
    ' #ranking .table-wrap{display:none}',
    ' #mobileTop10{display:grid;gap:9px;margin:4px 0 8px}',
    ' .mcard{background:#182a44;border:1px solid #385471;border-radius:12px;padding:12px;min-width:0;cursor:pointer;text-align:left;color:inherit;width:100%}',
    ' .mcard-top{display:flex;justify-content:space-between;gap:10px;align-items:baseline}',
    ' .mcard-pos{font-size:18px;font-weight:800;color:#e8c578;white-space:nowrap}',
    ' .mcard-xp{font-size:16px;font-weight:800;color:#e8c578;white-space:nowrap}',
    ' .mcard-name{display:block;font-weight:700;font-size:15px;margin-top:4px;overflow-wrap:anywhere}',
    ' .mcard-meta{display:block;color:#a7bcdb;font-size:12px;margin-top:3px;overflow-wrap:anywhere}',
    ' .mcard-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;margin-top:9px;font-size:12px;color:#adbfda}',
    ' .mcard-grid b{display:block;color:#f2f5fb;font-size:13px;overflow-wrap:anywhere}',
    ' .mobile-note{color:#adbfda;font-size:12px;margin:2px 0 6px}',
    '}',
    '.checklist{margin:22px 0 6px;border:1px solid #385471;border-radius:12px;padding:14px;background:#14243c}',
    '.checklist h2{margin-top:0}',
    '.check-item{display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-top:1px solid #2a3f5c;cursor:pointer}',
    '.check-item input{width:20px;height:20px;flex:none;margin-top:1px;accent-color:#d5a957}',
    '.check-item span{overflow-wrap:anywhere}',
    '.check-item.done span{color:#82d7b5;text-decoration:line-through}',
    '.simulator{margin:22px 0 6px;border:1px solid #385471;border-radius:12px;padding:14px;background:#14243c}',
    '.simulator h2{margin-top:0}',
    '.sim-result{margin-top:12px;border:1px solid #d5a957;background:#302716;color:#ffe9bd;border-radius:10px;padding:12px;line-height:1.65;overflow-wrap:anywhere}',
    '.sim-result:empty{display:none}',
    '.mcard.eu{border-color:#d5a957;background:#2a2113}',
    '.mobile-acoes{display:grid;gap:8px;margin:10px 0 4px}',
    '.mobile-acoes button{min-height:48px;border:1px solid #d5a957;border-radius:12px;background:#302716;color:#ffe3a2;font-weight:800;font-size:15px;cursor:pointer}',
    '.mobile-vazio{border:1px dashed #567090;border-radius:12px;padding:16px;color:#cfe0f7;line-height:1.6}',
    '.mobile-vazio button{min-height:44px;margin-top:10px;border:1px solid #d5a957;border-radius:10px;background:#302716;color:#ffe3a2;font-weight:800;padding:10px 14px;cursor:pointer}',
    '#meuRanking{border:1px solid #d5a957;border-radius:14px;background:linear-gradient(135deg,#2a2113,#162a44);padding:14px;margin:10px 0}',
    '#meuRanking h3{margin:0 0 6px;font-size:16px;color:#ffe3a2}',
    '#meuRanking p{margin:4px 0;color:#dbe7f7;font-size:14px;line-height:1.6}',
    '#meuRanking .meu-pos{font-size:26px;font-weight:900;color:#f1c576}',
    '#meuRanking select{width:100%;min-height:48px;margin-top:8px;font-size:16px}',
    '#meuRanking .meu-acoes{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}',
    '#meuRanking .meu-acoes button{min-height:44px;border:1px solid #d5a957;border-radius:10px;background:#302716;color:#ffe3a2;font-weight:800;padding:10px 14px;cursor:pointer}',
    '#meuRanking .meu-delta{font-weight:800}',
    '#meuRanking .meu-delta.sobe{color:#82d7b5}',
    '#meuRanking .meu-delta.desce{color:#ffb59d}',
    '#meuRanking .meu-barra{height:10px;border-radius:999px;background:#0e1c30;border:1px solid #385471;overflow:hidden;margin:8px 0 2px}',
    '#meuRanking .meu-barra i{display:block;height:100%;background:linear-gradient(90deg,#b98a3e,#f1c576);border-radius:999px}',
    '#meuRanking .meu-acoes a{display:inline-flex;align-items:center;min-height:44px;border:1px solid #2e7d5b;border-radius:10px;background:#123528;color:#b9f2d8;font-weight:800;padding:10px 14px;text-decoration:none}',
    '#meuRanking .meu-confirma{color:#82d7b5;font-weight:800}',
    '#meuRanking .meu-historico{color:#adbfda;font-size:13px}',
    '#top3RetaFinal{border:1px solid #385471;border-radius:14px;background:#14243c;padding:14px;margin:10px 0}',
    '#top3RetaFinal h3{margin:0 0 4px;font-size:16px;color:#ffe3a2}',
    '#top3RetaFinal p{margin:4px 0;color:#dbe7f7;font-size:14px;line-height:1.6}',
    '#top3RetaFinal .top3-linha{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:baseline;padding:8px 10px;border-top:1px solid #2a3f5c;border-radius:8px}',
    '#top3RetaFinal .top3-linha.eu{background:rgba(213,169,87,.16);outline:1px solid #d5a957}',
    '#top3RetaFinal .top3-medalha{font-size:18px}',
    '#top3RetaFinal .top3-nome{font-weight:800;overflow-wrap:anywhere}',
    '#top3RetaFinal .top3-xp{margin-left:auto;font-weight:800;color:#f1c576;white-space:nowrap}',
    '#top3RetaFinal .top3-gap{flex:1 1 100%;color:#adbfda;font-size:13px}',
    '#top3RetaFinal .top3-acoes{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}',
    '#top3RetaFinal .top3-acoes button{min-height:44px;border:1px solid #d5a957;border-radius:10px;background:#302716;color:#ffe3a2;font-weight:800;padding:10px 14px;cursor:pointer}',
    '#top3RetaFinal .top3-acoes a{display:inline-flex;align-items:center;min-height:44px;border:1px solid #2e7d5b;border-radius:10px;background:#123528;color:#b9f2d8;font-weight:800;padding:10px 14px;text-decoration:none}',
    '#meuRanking .meu-ritmo{color:#ffe3a2;font-weight:700}',
    '#meuRanking .meu-defesa{color:#ffb59d;font-weight:700}',
    '#meuRanking .meu-vgv{color:#82d7b5;font-weight:700}',
    '#meuRanking .meu-venda-dia{color:#f1c576;font-weight:700}',
    '#meuRanking .meu-desde-visita{font-weight:700}',
    '#meuRanking .meu-desde-visita.acima{color:#82d7b5}',
    '#meuRanking .meu-desde-visita.abaixo{color:#ffb59d}',
    '#meuRanking .meu-desde-visita.neutro{color:#ffe3a2}',
    '#top3RetaFinal .top3-pressao{color:#ffb59d;font-weight:700}',
    '#buscaRankingResultado{color:#cfdff2;font-size:13px;margin:0 0 10px}',
    '#buscaRankingResultado:empty{margin:0}',
    '#limparBuscaRanking{min-height:44px;border:1px solid #567090;border-radius:10px;background:#1b2d45;color:#ffe3a2;font-weight:800;padding:10px 14px;cursor:pointer}',
    '#rankRows tr.eu td{background:rgba(213,169,87,.18);font-weight:700}',
    '@media(max-width:680px){#ranking .toolbar input{flex:1 1 100%;min-height:50px;font-size:16px}#ranking .toolbar select{flex:1 1 100%;min-height:48px;font-size:16px}}',
  ].join('\n');
  document.head.appendChild(css);

  function el(id) { return document.getElementById(id); }
  function escHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function brDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
    return m ? m[3] + '/' + m[2] + '/' + m[1] : null;
  }
  function numFmt(n) { return new Intl.NumberFormat('pt-BR').format(Math.round(n)); }
  function moneyFmt(n) {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(n);
  }

  /* ---------- 1) Carimbo de dados ---------- */
  var stampBox = document.createElement('div');
  stampBox.className = 'data-stamp';
  stampBox.id = 'dataStamp';
  stampBox.innerHTML = '<span class="stamp">Dados até — conferindo…</span>';
  var rankingSection = el('ranking');
  if (rankingSection) {
    var toolbar = rankingSection.querySelector('.toolbar');
    if (toolbar) rankingSection.insertBefore(stampBox, toolbar);
    else rankingSection.appendChild(stampBox);
  }

  function updateStamp() {
    var status = el('publicLoadStatus');
    var text = status ? status.textContent : '';
    var m = /Base:\s*(\d{4}-\d{2}-\d{2})/.exec(text);
    if (!m) {
      if (/não foi possível|indispon/i.test(text)) {
        stampBox.innerHTML = '<span class="stamp stamp-warn">⚠️ Dados até — não confirmado nesta consulta</span>' +
          '<small>Atualize o ranking para confirmar a data da base.</small>';
      }
      return;
    }
    var iso = m[1];
    var html = '<span class="stamp">📅 Dados até ' + brDate(iso) + '</span>';
    if (iso < LATEST_PREPARED) {
      html += '<span class="stamp stamp-warn">⚠️ Base anterior à mais recente preparada (' +
        brDate(LATEST_PREPARED) + ')</span><small>A base nova entra pelo import do gestor em Gestão → Atualizar resultados.</small>';
    } else {
      html += posApuracao()
        ? '<small>Apuração final foi em 31/12/2026 — resultado oficial só depois da homologação do gestor.</small>'
        : '<small>Ranking provisório até a apuração final de 31/12/2026.</small>';
    }
    stampBox.innerHTML = html;
  }

  /* ---------- 2) Cards do top 10 no celular ---------- */
  var mobileBox = document.createElement('div');
  mobileBox.id = 'mobileTop10';
  mobileBox.setAttribute('aria-label', 'Top 10 do ranking');
  var tableWrap = rankingSection ? rankingSection.querySelector('.table-wrap') : null;
  if (tableWrap && tableWrap.parentNode) tableWrap.parentNode.insertBefore(mobileBox, tableWrap);

  var mostrarTodos = false;
  var MEU_KEY = 'arena-meu-nome';
  var ULTIMA_KEY = 'arena-ultima-pessoa';
  function meuNome() { try { return localStorage.getItem(MEU_KEY) || ''; } catch (e) { return ''; } }
  function filtroAtivo() {
    var s = el('search'), r = el('roleFilter');
    return !!((s && s.value.trim()) || (r && r.value));
  }
  function xpDaLinha(row) {
    var c = row.querySelectorAll('td');
    var n = parseInt(String(c[10] ? c[10].textContent : '').replace(/[^0-9-]/g, ''), 10);
    return isNaN(n) ? 0 : n;
  }
  // Lista completa sem filtro (pra minha posicao nao sumir quando busca filtra)
  function rankingCompleto() {
    try {
      if (typeof ranking === 'function' && typeof people !== 'undefined' && people.length) {
        return ranking().map(function (p, i) {
          return { pos: i + 1, name: p.name, role: p.role,
                   xp: (typeof approvalsAvailable !== 'undefined' && approvalsAvailable && typeof xp === 'function') ? xp(p) : baseXP(p) };
        });
      }
    } catch (e) { /* cai pra leitura da tabela */ }
    return Array.prototype.map.call(document.querySelectorAll('#rankRows tr.clickrow'), function (row) {
      var c = row.querySelectorAll('td');
      return { pos: parseInt(c[0].textContent, 10) || 0, name: row.dataset.person || c[2].textContent.trim(),
               role: c[1].textContent.trim(), xp: xpDaLinha(row) };
    });
  }

  function updateMobileCards() {
    var rows = document.querySelectorAll('#rankRows tr.clickrow');
    var busca = el('search');
    if (!rows.length) {
      mobileBox.innerHTML = (busca && busca.value.trim())
        ? '<div class="mobile-vazio">Ninguém encontrado com esse nome no ranking.' +
          '<br><button type="button" id="limparBuscaMobile">✕ Limpar busca e ver todos</button></div>'
        : '';
      var lb = el('limparBuscaMobile');
      if (lb) lb.addEventListener('click', limparBusca);
      atualizarBuscaResultado(0);
      return;
    }
    var filtrando = filtroAtivo();
    var limite = (filtrando || mostrarTodos) ? rows.length : Math.min(10, rows.length);
    var html = '<p class="mobile-note">' + (filtrando
      ? rows.length + ' encontrado(s) — toque num card para ver o resultado individual.'
      : 'Mostrando ' + limite + ' de ' + rows.length + ' no celular — toque num card para ver o resultado individual.') + '</p>';
    Array.prototype.slice.call(rows, 0, limite).forEach(function (row) {
      var c = row.querySelectorAll('td');
      if (c.length < 11) return;
      var t = function (i) { return c[i].textContent.trim(); };
      html += '<button type="button" class="mcard' + ((row.dataset.person || t(2)) === meuNome() ? ' eu' : '') + '" data-mobile-person="' + escHtml(row.dataset.person || t(2)) + '">' +
        '<span class="mcard-top"><span class="mcard-pos">' + escHtml(t(0)) + '</span>' +
        '<span class="mcard-xp">' + escHtml(t(10)) + '</span></span>' +
        '<span class="mcard-name">' + escHtml(t(2)) + '</span>' +
        '<span class="mcard-meta">' + escHtml(t(1)) + ' · VGV líquido ' + escHtml(t(3)) + '</span>' +
        '<span class="mcard-grid">' +
        '<span>XP pelo VGV<b>' + escHtml(t(5)) + '</b></span>' +
        '<span>TOP + outros<b>' + escHtml(t(8)) + '</b></span>' +
        '<span>Presença<b>' + escHtml(t(6)) + '</b></span>' +
        '<span>Pontualidade<b>' + escHtml(t(7)) + '</b></span>' +
        '</span></button>';
    });
    if (!filtrando && rows.length > 10) {
      html += '<div class="mobile-acoes"><button type="button" id="verTodosRanking">' +
        (mostrarTodos ? 'Mostrar só o top 10' : '👀 Ver todos os ' + rows.length + ' do ranking') + '</button></div>';
    }
    mobileBox.innerHTML = html;
    var vt = el('verTodosRanking');
    if (vt) vt.addEventListener('click', function () { mostrarTodos = !mostrarTodos; updateMobileCards(); });
    atualizarBuscaResultado(rows.length);
    atualizarMeuRanking();
    mobileBox.querySelectorAll('[data-mobile-person]').forEach(function (card) {
      card.addEventListener('click', function () {
        var name = card.getAttribute('data-mobile-person');
        var row = document.querySelector('#rankRows tr[data-person="' + CSS.escape(name) + '"]');
        if (row) row.click();
      });
    });
  }

  /* ---------- 2b) Busca com limpar + minha posicao + lembrar pessoa ---------- */
  var toolbarRanking = rankingSection ? rankingSection.querySelector('.toolbar') : null;
  var limparBtn = document.createElement('button');
  limparBtn.type = 'button'; limparBtn.id = 'limparBuscaRanking'; limparBtn.textContent = '✕ Limpar';
  limparBtn.hidden = true;
  if (toolbarRanking) toolbarRanking.appendChild(limparBtn);
  var buscaResultado = document.createElement('p');
  buscaResultado.id = 'buscaRankingResultado'; buscaResultado.setAttribute('aria-live', 'polite');
  if (toolbarRanking && toolbarRanking.parentNode) toolbarRanking.parentNode.insertBefore(buscaResultado, toolbarRanking.nextSibling);
  function limparBusca() {
    var s = el('search'), r = el('roleFilter');
    if (s) s.value = '';
    if (r) r.value = '';
    mostrarTodos = false;
    if (s) s.dispatchEvent(new Event('input', { bubbles: true }));
    if (r) r.dispatchEvent(new Event('change', { bubbles: true }));
  }
  limparBtn.addEventListener('click', limparBusca);
  function atualizarBuscaResultado(n) {
    var s = el('search'), r = el('roleFilter');
    var ativo = filtroAtivo();
    limparBtn.hidden = !ativo;
    if (!ativo) { buscaResultado.textContent = ''; return; }
    var termo = s && s.value.trim() ? ' para "' + s.value.trim() + '"' : '';
    buscaResultado.textContent = n === 0
      ? 'Ninguém encontrado' + termo + '. Confira a escrita ou limpe a busca.'
      : n + ' profissional(is) encontrado(s)' + termo + ' — a posição mostrada é a do ranking geral.';
  }

  var meuBox = document.createElement('div');
  meuBox.id = 'meuRanking';
  // Volta 2: posicao da ultima visita neste aparelho + compartilhar.
  // Volta 8: retrato POR PESSOA neste aparelho (trocar de nome nao mistura)
  // e comparacao do ganho desde a ultima visita com o ritmo necessario
  // ate 31/12 (mesma conta do ritmoDia: falta pra quem esta na frente
  // dividida pelos dias de corrida contando hoje).
  // Desenho do retrato: cada pessoa tem "ref" (referencia congelada da
  // comparacao) e "ultimo" (ultimo retrato visto). Ao abrir, se o ultimo
  // retrato tem 3h ou mais, ele vira a referencia; recarregar minutos
  // depois mantem a mesma comparacao (nao apaga), e o retrato de agora
  // fica guardado como "ultimo" pra virar referencia na visita seguinte.
  // Nada sai do aparelho; a linha entra no texto copiado/WhatsApp.
  var SNAP_KEY = 'arena-meu-snapshot';
  var RETRATOS_KEY = 'arena-meus-retratos-v8';
  var desdeCache = {};
  function dataHoraCurta(em) {
    var d = new Date(em);
    var dd = ('0' + d.getDate()).slice(-2), mm = ('0' + (d.getMonth() + 1)).slice(-2);
    var hh = ('0' + d.getHours()).slice(-2), mi = ('0' + d.getMinutes()).slice(-2);
    return dd + '/' + mm + ' ' + hh + ':' + mi;
  }
  function haQuanto(em, agora) {
    var horas = (agora - em) / 3600000;
    if (horas < 24) {
      var h = Math.max(1, Math.round(horas));
      return 'há ' + h + (h === 1 ? ' hora' : ' horas');
    }
    var dias = horas / 24;
    var txt = dias.toFixed(1).replace('.', ',').replace(',0', '');
    return 'há ' + txt + (dias < 1.5 ? ' dia' : ' dias');
  }
  function desdeUltimaVisita(eu, total, faltaAcima, idx) {
    if (desdeCache[eu.name]) return desdeCache[eu.name];
    var agora = Date.now();
    var retratos = {};
    try { retratos = JSON.parse(localStorage.getItem(RETRATOS_KEY) || '{}') || {}; } catch (e) {}
    var rec = retratos[eu.name] || null;
    if (!rec) {
      // Aproveita o retrato unico das voltas anteriores, se for da pessoa.
      try {
        var legado = JSON.parse(localStorage.getItem(SNAP_KEY) || 'null');
        if (legado && legado.name === eu.name && legado.pos) {
          rec = { ref: null, ultimo: { pos: legado.pos, xp: legado.xp || 0, em: legado.em || agora } };
        }
      } catch (e) {}
    }
    if (rec && rec.ultimo && agora - rec.ultimo.em >= 3 * 3600000) rec.ref = rec.ultimo;
    var ref = rec && rec.ref && rec.ref.em < agora ? rec.ref : null;
    if (!rec) rec = { ref: null, ultimo: null };
    rec.ultimo = { pos: eu.pos, xp: eu.xp, em: agora };
    retratos[eu.name] = rec;
    try { localStorage.setItem(RETRATOS_KEY, JSON.stringify(retratos)); } catch (e) {}
    try {
      localStorage.setItem(SNAP_KEY, JSON.stringify({ name: eu.name, pos: eu.pos, xp: eu.xp, total: total, em: agora }));
    } catch (e) {}
    var dias = diasDeCorrida();
    var resultado;
    if (!ref) {
      var textoPrimeira = '👋 Primeira visita registrada neste aparelho: guardamos seu retrato de agora (' +
        eu.pos + 'º, ' + numFmt(eu.xp) + ' XP) só aqui' +
        (dias ? ' — na próxima visita, daqui a algumas horas, comparamos seu ganho com o ritmo necessário até 31/12.'
              : ' — na próxima visita comparamos seu ganho desde então.');
      resultado = { html: '<p class="meu-desde-visita neutro">' + escHtml(textoPrimeira) + '</p>', texto: '' };
    } else {
      var dXp = eu.xp - (ref.xp || 0);
      var diasDecorridos = Math.max((agora - ref.em) / 86400000, 1 / 24);
      var ganhoDia = dXp / diasDecorridos;
      var icone = dXp < 0 ? '📉' : '📈';
      var ganhoTxt = dXp > 0 ? '+' + numFmt(dXp) + ' XP'
        : dXp < 0 ? 'seu XP caiu ' + numFmt(Math.abs(dXp)) + ' XP'
        : 'sem ganho de XP';
      var base = icone + ' Desde sua última visita (' + dataHoraCurta(ref.em) + ', ' + haQuanto(ref.em, agora) + '): ' +
        ganhoTxt + ' (posição ' + ref.pos + 'º → ' + eu.pos + 'º)';
      // Volta 9: o mesmo ganho/ritmo tambem em venda por dia, pelo fator
      // da funcao (ideia d da volta 8). E referencia aproximada: bonus
      // entram no XP, entao o equivalente nao e venda fechada.
      var ganhoVgvDia = ganhoDia / fatorXP(eu.role);
      var ganhoVgvTxt = dXp !== 0
        ? ' (≈ ' + moneyFmt(ganhoVgvDia) + ' de VGV líquido/dia pelo seu fator — referência, bônus entram no XP)'
        : '';
      var veredito, classe;
      if (!dias) {
        veredito = '. A apuração final foi em 31/12/2026 — sem ritmo pra comparar, fica o registro do caminho.';
        classe = 'neutro';
      } else if (idx === 0) {
        if (dXp >= 0) { veredito = ganhoVgvTxt + '. Você lidera: não há ritmo pra alcançar ninguém, e seu ganho mantém a defesa no ritmo.'; classe = 'acima'; }
        else { veredito = ganhoVgvTxt + '. Você lidera, mas caiu XP desde a última visita — abaixo do ritmo de defesa, olho em quem vem atrás.'; classe = 'abaixo'; }
      } else if (faltaAcima <= 0) {
        veredito = ganhoVgvTxt + '. Você está empatado em XP com quem está na frente: qualquer ganho te coloca na frente.';
        classe = dXp > 0 ? 'acima' : 'neutro';
      } else {
        var ritmoNec = Math.ceil(faltaAcima / dias);
        var esperado = ritmoNec * diasDecorridos;
        var ritmoTxt = ', ≈ ' + numFmt(ganhoDia) + ' XP por dia' + ganhoVgvTxt +
          '. Ritmo necessário até 31/12: ' + numFmt(ritmoNec) + ' XP/dia (' +
          vgvDiaParaGap(faltaAcima, eu.role) + ') — você está ';
        if (dXp > esperado + 0.5) { veredito = ritmoTxt + 'acima do ritmo. 💪'; classe = 'acima'; }
        else if (dXp < esperado - 0.5) { veredito = ritmoTxt + 'abaixo do ritmo.'; classe = 'abaixo'; }
        else { veredito = ritmoTxt + 'no ritmo.'; classe = 'neutro'; }
      }
      var texto = base + veredito;
      resultado = { html: '<p class="meu-desde-visita ' + classe + '">' + escHtml(texto) + '</p>', texto: texto };
    }
    desdeCache[eu.name] = resultado;
    return resultado;
  }

  // Volta 3: trajetoria das ultimas visitas neste aparelho (so posicao/XP/data).
  var HIST_KEY = 'arena-meu-historico';
  var historicoCache = {};
  function rotuloDia(em) {
    var d = new Date(em), hoje = new Date();
    var mesmoDia = d.getFullYear() === hoje.getFullYear() && d.getMonth() === hoje.getMonth() && d.getDate() === hoje.getDate();
    if (mesmoDia) return 'hoje';
    return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2);
  }
  function historicoHtml(eu) {
    if (historicoCache[eu.name]) return historicoCache[eu.name];
    var pontos = [];
    try {
      var guardado = JSON.parse(localStorage.getItem(HIST_KEY) || 'null');
      if (guardado && guardado.name === eu.name && Array.isArray(guardado.pontos)) pontos = guardado.pontos;
    } catch (e) {}
    if (!pontos.length) {
      try {
        var snap = JSON.parse(localStorage.getItem(SNAP_KEY) || 'null');
        if (snap && snap.name === eu.name && snap.pos && (snap.pos !== eu.pos || snap.xp !== eu.xp)) {
          pontos = [{ pos: snap.pos, xp: snap.xp || 0, em: snap.em || Date.now() }];
        }
      } catch (e) {}
    }
    var ultimo = pontos[pontos.length - 1];
    if (!ultimo || ultimo.pos !== eu.pos || ultimo.xp !== eu.xp || rotuloDia(ultimo.em) !== 'hoje') {
      pontos.push({ pos: eu.pos, xp: eu.xp, em: Date.now() });
    }
    pontos = pontos.slice(-6);
    try { localStorage.setItem(HIST_KEY, JSON.stringify({ name: eu.name, pontos: pontos })); } catch (e) {}
    var html;
    if (pontos.length < 2) {
      html = '<p class="meu-historico">🛤️ Guardamos sua posição de hoje neste aparelho — na próxima visita, sua trajetória aparece aqui.</p>';
    } else {
      var melhor = Math.min.apply(null, pontos.map(function (p) { return p.pos; }));
      html = '<p class="meu-historico">🛤️ Suas visitas neste aparelho: ' +
        pontos.map(function (p) { return p.pos + 'º (' + rotuloDia(p.em) + ')'; }).join(' → ') +
        ' · melhor posição: ' + melhor + 'º.</p>';
    }
    historicoCache[eu.name] = html;
    return html;
  }
  // Volta 3: reta final do top 3 com as distancias (mesmos numeros do ranking).
  // Volta 4: ritmo por dia pra virar + texto pronto do top 3 (copiar/WhatsApp).
  var top3Box = document.createElement('div');
  top3Box.id = 'top3RetaFinal';
  // Volta 11: depois de 31/12 a corrida acabou — os textos viram
  // historico ("como ficou", "ficou a X XP"), sem declarar campeao:
  // o resultado oficial so existe depois da homologacao do gestor e a
  // base na tela pode ainda nao ser a final importada.
  function posApuracao() { return diasDeCorrida() === 0; }
  function diasDeCorrida() {
    var hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    var fim = new Date(2026, 11, 31);
    var dias = Math.round((fim - hoje) / 86400000);
    return dias >= 0 ? dias + 1 : 0; // contando hoje ate 31/12
  }
  function ritmoDia(gap) {
    var dias = diasDeCorrida();
    if (!dias || gap <= 0) return '';
    return '🎯 Ritmo: ' + numFmt(Math.ceil(gap / dias)) + ' XP por dia nos ' + dias +
      (dias === 1 ? ' dia que resta (hoje)' : ' dias de corrida contando hoje') + '.';
  }
  // Volta 6: traduzir o gap de XP em VGV liquido (fator da funcao ja
  // usado no XP base: CAPTADOR 1,4 / CONSULTOR 1,2 / CLOSER 1 por R$ 1).
  // E aproximacao honesta: bonus podem encurtar o caminho.
  function fatorXP(role) { return { CAPTADOR: 1.4, CONSULTOR: 1.2, CLOSER: 1 }[role] || 1; }
  function vgvParaGap(gap, role) {
    if (!gap || gap <= 0) return '';
    return '\u2248 ' + moneyFmt(Math.ceil(gap / fatorXP(role) - 1e-9)) + ' de VGV l\u00edquido';
  }
  // Volta 7: o mesmo gap traduzido em venda por dia ate 31/12 (o numero
  // que o captador usa pra planejar o dia na reta final). Mesma conta da
  // volta 6 dividida pelos dias de corrida contando hoje; aproximacao
  // honesta, sem contar bonus.
  function vgvDiaParaGap(gap, role) {
    var dias = diasDeCorrida();
    if (!dias || !gap || gap <= 0) return '';
    return '\u2248 ' + moneyFmt(Math.ceil(gap / (dias * fatorXP(role)) - 1e-9)) +
      ' de VGV l\u00edquido por dia';
  }
  function atualizarTop3(lista) {
    if (!lista || lista.length < 2) { top3Box.innerHTML = ''; top3Box.hidden = true; return; }
    top3Box.hidden = false;
    var medalhas = ['🥇', '🥈', '🥉'];
    var lider = lista[0];
    var pos = posApuracao();
    var gaps = lista.slice(0, 3).map(function (p, i) {
      if (i === 0) return pos
        ? 'Primeiro lugar na base atual — resultado oficial só depois da homologação do gestor.'
        : 'Liderando a corrida pela BMW X1.';
      if (pos && i === 1) {
        var gp1 = Math.max(0, lider.xp - p.xp);
        return gp1 === 0 ? 'Empatou em XP com o 1º na base atual.'
          : 'Ficou a ' + numFmt(gp1) + ' XP do 1º (' +
            (lider.xp > 0 ? Math.round(p.xp / lider.xp * 100) : 100) + '% do XP do líder).';
      }
      if (pos && i === 2) {
        var gp2 = Math.max(0, lista[1].xp - p.xp);
        return 'Ficou a ' + numFmt(gp2) + ' XP do 2º e ' +
          numFmt(Math.max(0, lider.xp - p.xp)) + ' XP do líder, na base atual.';
      }
      if (i === 1) {
        var g1 = Math.max(0, lider.xp - p.xp);
        return 'Faltam ' + numFmt(g1) + ' XP pra tomar a liderança (' +
          (lider.xp > 0 ? Math.round(p.xp / lider.xp * 100) : 100) + '% do XP do líder' +
          (g1 > 0 ? '; em venda, ' + vgvParaGap(g1, p.role) : '') + '). ' + ritmoDia(g1) +
          // Volta 10: o ritmo do top 3 tambem em venda/dia (ideia b da volta 9).
          (g1 > 0 && vgvDiaParaGap(g1, p.role) ? ' Em venda: ' + vgvDiaParaGap(g1, p.role) + ', sem contar bônus.' : '');
      }
      var g2 = Math.max(0, lista[1].xp - p.xp);
      return 'Faltam ' + numFmt(g2) + ' XP pro 2º' +
        (g2 > 0 ? ' (em venda, ' + vgvParaGap(g2, p.role) + ')' : '') + ' e ' +
        numFmt(Math.max(0, lider.xp - p.xp)) + ' XP pro líder. ' + ritmoDia(g2) +
        (g2 > 0 && vgvDiaParaGap(g2, p.role) ? ' Em venda: ' + vgvDiaParaGap(g2, p.role) + ' pro 2º, sem contar bônus.' : '');
    });
    var linhas = lista.slice(0, 3).map(function (p, i) {
      return '<div class="top3-linha' + (p.name === meuNome() ? ' eu' : '') + '">' +
        '<span class="top3-medalha">' + medalhas[i] + '</span>' +
        '<span class="top3-nome">' + escHtml(p.name) + '</span>' +
        '<span>' + escHtml(p.role) + '</span>' +
        '<span class="top3-xp">' + numFmt(p.xp) + ' XP</span>' +
        '<span class="top3-gap">' + gaps[i] + '</span></div>';
    }).join('');
    // Volta 5: pressao no podio — o 4o tambem ameaca, e quem esta no
    // podio precisa saber o tamanho da folga (mesmos numeros do ranking).
    var quarto = lista.length > 3 ? lista[3] : null;
    var pressaoPodio = '';
    if (quarto) {
      var gapPodio = Math.max(0, lista[2].xp - quarto.xp);
      pressaoPodio = pos
        ? (gapPodio === 0
          ? '👀 Logo fora do pódio: o 4º ' + quarto.name + ' (' + quarto.role + ') empatou em XP com o 3º na base atual.'
          : '👀 Logo fora do pódio: o 4º ' + quarto.name + ' (' + quarto.role + ') ficou a ' +
            numFmt(gapPodio) + ' XP do 3º na base atual.')
        : gapPodio === 0
        ? '👀 Pressão no pódio: o 4º ' + quarto.name + ' (' + quarto.role + ') empatou em XP com o 3º.'
        : '👀 Pressão no pódio: o 4º ' + quarto.name + ' (' + quarto.role + ') está a ' +
          numFmt(gapPodio) + ' XP do 3º (em venda, ' + vgvParaGap(gapPodio, quarto.role) + ' dele).' +
          (diasDeCorrida() ? ' No ritmo de ' + numFmt(Math.ceil(gapPodio / diasDeCorrida())) +
            ' XP por dia (' + vgvDiaParaGap(gapPodio, quarto.role) + ') entra no pódio se o 3º parar.' : '');
    }
    var textoTop3 = (pos ? '🏁 ARENA X — como ficou o top 3 (base atual)\n'
        : '🏁 ARENA X — reta final, corrida pela BMW X1\n') + diasAteApuracao() + '\n' +
      lista.slice(0, 3).map(function (p, i) {
        return medalhas[i] + ' ' + p.name + ' (' + p.role + ') — ' + numFmt(p.xp) + ' XP\n   ' + gaps[i];
      }).join('\n') +
      (pressaoPodio ? '\n' + pressaoPodio : '') +
      (diasDeCorrida() ? '\nRitmo conta hoje até 31/12 e supõe quem está na frente parado — se ele pontuar, precisa mais.'
        : '\nResultado oficial só depois da homologação do gestor.');
    top3Box.innerHTML = '<h3>' + (pos ? '🏁 Como ficou o top 3' : '🏁 Reta final — top 3') + '</h3><p>' + diasAteApuracao() +
      (pos ? ' O pódio como está na base atual — o resultado oficial sai depois da homologação do gestor:'
           : ' Quem está no pódio e quanto falta pra virar o jogo:') + '</p>' + linhas +
      (pressaoPodio ? '<p class="top3-pressao">' + escHtml(pressaoPodio) + '</p>' : '') +
      (diasDeCorrida() ? '<p>🎯 O ritmo conta hoje até 31/12 e supõe quem está na frente parado — se ele também pontuar, precisa mais.</p>' : '') +
      '<div class="top3-acoes"><button type="button" id="copiarTop3">📋 Copiar top 3</button>' +
      '<a id="whatsTop3" target="_blank" rel="noopener" href="https://wa.me/?text=' +
      encodeURIComponent(textoTop3) + '">💬 WhatsApp</a></div>';
    var ct = el('copiarTop3');
    if (ct) ct.addEventListener('click', function () { copiarTexto(textoTop3, ct, '📋 Copiar top 3'); });
  }
  function diasAteApuracao() {
    var hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    var fim = new Date(2026, 11, 31);
    var dias = Math.round((fim - hoje) / 86400000);
    if (dias > 1) return 'Faltam ' + dias + ' dias pra apuração final (31/12/2026).';
    if (dias === 1) return 'Amanhã é a apuração final (31/12/2026)!';
    if (dias === 0) return 'Hoje é a apuração final (31/12/2026)!';
    return 'Apuração final foi em 31/12/2026.';
  }
  function copiarTexto(texto, botao, rotulo) {
    var confirma = function () {
      botao.textContent = '✅ Copiado!';
      setTimeout(function () { botao.textContent = rotulo; }, 2500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(confirma).catch(function () { copiarFallback(texto); confirma(); });
    } else { copiarFallback(texto); confirma(); }
  }
  function copiarFallback(texto) {
    var ta = document.createElement('textarea');
    ta.value = texto; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove();
  }
  if (rankingSection && toolbarRanking) {
    rankingSection.insertBefore(meuBox, toolbarRanking);
    rankingSection.insertBefore(top3Box, toolbarRanking);
  }
  function atualizarMeuRanking() {
    var lista = rankingCompleto();
    atualizarTop3(lista);
    if (!lista.length) { meuBox.innerHTML = ''; return; }
    var nome = meuNome();
    var eu = null, idx = -1;
    lista.forEach(function (p, i) { if (p.name === nome) { eu = p; idx = i; } });
    var opcoes = '<option value="">⭐ Quem é você? Toque e escolha seu nome</option>' + lista.slice().sort(function (a, b) {
      return a.name.localeCompare(b.name);
    }).map(function (p) {
      return '<option value="' + escHtml(p.name) + '"' + (p.name === nome ? ' selected' : '') + '>' + escHtml(p.name) + ' · ' + escHtml(p.role) + '</option>';
    }).join('');
    if (!eu) {
      meuBox.innerHTML = '<h3>⭐ Minha posição na corrida</h3>' +
        '<p>Escolha seu nome uma vez e a ARENA X lembra neste aparelho: sua posição, seu XP e quanto falta pra passar quem está na frente.</p>' +
        '<select id="meuNomeSelect" aria-label="Quem é você no ranking">' + opcoes + '</select>';
    } else {
      var lider = lista[0], acima = idx > 0 ? lista[idx - 1] : null;
      var faltaAcima = acima ? Math.max(0, acima.xp - eu.xp) : 0;
      var faltaLider = Math.max(0, lider.xp - eu.xp);
      var pctLider = lider.xp > 0 ? Math.min(100, Math.round(eu.xp / lider.xp * 100)) : 100;
      // Volta 5: defesa — quem vem logo atras e o ritmo dele pra te passar.
      var atras = idx < lista.length - 1 ? lista[idx + 1] : null;
      var defesa = '';
      if (atras) {
        var folga = Math.max(0, eu.xp - atras.xp);
        defesa = posApuracao()
          ? (folga === 0
            ? '👀 Logo atrás: ' + atras.name + ' (' + atras.pos + 'º) empatou em XP com você na base atual.'
            : '👀 Logo atrás: ' + atras.name + ' (' + atras.pos + 'º) ficou ' + numFmt(folga) +
              ' XP atrás de você na base atual.')
          : folga === 0
          ? '👀 Logo atrás: ' + atras.name + ' (' + atras.pos + 'º) empatou em XP com você.'
          : '👀 Logo atrás: ' + atras.name + ' (' + atras.pos + 'º) está ' + numFmt(folga) +
            ' XP atrás de você.' +
            (diasDeCorrida() ? ' No ritmo de ' + numFmt(Math.ceil(folga / diasDeCorrida())) +
              ' XP por dia passa você se você parar.' : '');
      }
      var linhaVgv = '';
      if (posApuracao()) linhaVgv = '';
      else if (idx === 0 && atras && eu.xp > atras.xp) {
        linhaVgv = '💰 Sua folga de ' + numFmt(eu.xp - atras.xp) + ' XP vale ' +
          vgvParaGap(eu.xp - atras.xp, atras.role) + ' que o ' + atras.pos +
          'º precisaria vender pra te alcançar, sem contar bônus.';
      } else if (idx > 0 && faltaAcima > 0) {
        linhaVgv = '💰 Em venda: pra alcançar ' + acima.name + ', ' + vgvParaGap(faltaAcima, eu.role) +
          ' pelo seu fator (' + eu.role + ': ' + numFmt(fatorXP(eu.role) * 1000) + ' XP por R$ 1.000)' +
          (idx > 1 && faltaLider > 0 ? '; pro líder, ' + vgvParaGap(faltaLider, eu.role) : '') +
          ' — sem contar bônus, que podem encurtar.';
      }
      // Volta 7: venda por dia pra alcancar quem esta na frente e pra
      // defender de quem vem atras (fator de quem precisa vender).
      var linhaVendaDia = '';
      var diasCorrida = diasDeCorrida();
      if (diasCorrida) {
        var partesDia = [];
        if (idx > 0 && faltaAcima > 0) {
          partesDia.push('pra alcançar ' + acima.name + ', ' + vgvDiaParaGap(faltaAcima, eu.role) +
            (idx > 1 && faltaLider > 0 ? '; pro líder, ' + vgvDiaParaGap(faltaLider, eu.role) : ''));
        }
        if (atras && eu.xp > atras.xp) {
          partesDia.push('pra defender, ' + atras.name + ' precisaria de ' +
            vgvDiaParaGap(eu.xp - atras.xp, atras.role) + ' pra te passar se você parar');
        }
        if (partesDia.length) {
          linhaVendaDia = '💸 Venda por dia nos ' + diasCorrida +
            (diasCorrida === 1 ? ' dia que resta (hoje)' : ' dias contando hoje até 31/12') +
            ': ' + partesDia.join('; ') + '. ' +
            (idx > 0 && faltaAcima > 0
              ? 'Sem contar bônus; se quem está na frente pontuar, precisa mais.'
              : 'Sem contar bônus; se você vender, sua folga aumenta.');
        }
      }
      var histHtml = historicoHtml(eu);
      var desde = desdeUltimaVisita(eu, lista.length, faltaAcima, idx);
      var pos = posApuracao();
      var textoCompartilhar = '🏆 ARENA X — corrida pela BMW X1\n' +
        (pos ? 'Fiquei em ' : 'Estou em ') + eu.pos + 'º de ' + lista.length + ' (' + eu.role + ') com ' + numFmt(eu.xp) + ' XP' +
        (pos ? ' na base atual.' : '.') +
        (idx === 0 ? (pos ? '\n👑 Primeiro lugar na base atual — resultado oficial só depois da homologação do gestor.'
                          : '\n👑 Liderando a corrida!') :
          (pos ? '\nFiquei a ' + numFmt(faltaAcima) + ' XP do ' + acima.pos + 'º' +
            (idx > 1 ? ' e a ' + numFmt(faltaLider) + ' XP do líder.' : '.')
          : '\nFaltam ' + numFmt(faltaAcima) + ' XP pra passar o ' + acima.pos + 'º' +
          (idx > 1 ? ' e ' + numFmt(faltaLider) + ' XP pra alcançar o líder.' : '.') +
          (ritmoDia(faltaAcima) ? '\n' + ritmoDia(faltaAcima) : ''))) +
        (linhaVgv ? '\n' + linhaVgv : '') +
        (linhaVendaDia ? '\n' + linhaVendaDia : '') +
        (defesa ? '\n' + defesa : '') +
        (desde.texto ? '\n' + desde.texto : '') +
        '\n' + diasAteApuracao();
      meuBox.innerHTML = '<h3>⭐ Minha posição — ' + escHtml(eu.name) + '</h3>' +
        '<p><span class="meu-pos">' + eu.pos + 'º</span> de ' + lista.length + ' · ' + escHtml(eu.role) + ' · <b>' + numFmt(eu.xp) + ' XP</b></p>' +
        desde.html + histHtml +
        (idx === 0
          ? (pos
            ? '<p>👑 Você está em primeiro lugar na base atual. ' + diasAteApuracao() +
              ' O resultado oficial sai depois da homologação do gestor.</p>'
            : '<p>👑 Você está liderando a corrida pela BMW X1. Segura essa posição! ' + diasAteApuracao() + '</p>')
          : pos
          ? '<p>Você ficou a <b>' + numFmt(faltaAcima) + ' XP</b> de ' + escHtml(acima.name) + ' (' + acima.pos + 'º)' +
            (idx > 1 ? ' e a <b>' + numFmt(faltaLider) + ' XP</b> do líder ' + escHtml(lider.name) + '.' : '.') +
            ' Resultado oficial só depois da homologação do gestor.</p>' +
            '<div class="meu-barra" role="img" aria-label="Você tem ' + pctLider + '% do XP do líder"><i style="width:' + pctLider + '%"></i></div>' +
            '<p>Você tem <b>' + pctLider + '%</b> do XP do líder. ' + diasAteApuracao() + '</p>'
          : '<p>Faltam <b>' + numFmt(faltaAcima) + ' XP</b> pra passar ' + escHtml(acima.name) + ' (' + acima.pos + 'º)' +
            (idx > 1 ? ' e <b>' + numFmt(faltaLider) + ' XP</b> pra alcançar o líder ' + escHtml(lider.name) + '.' : '.') + '</p>' +
            (ritmoDia(faltaAcima) ? '<p class="meu-ritmo">' + ritmoDia(faltaAcima) +
              (idx > 1 && ritmoDia(faltaLider) ? ' Pra alcançar o líder: ' + numFmt(Math.ceil(faltaLider / diasDeCorrida())) + ' XP por dia.' : '') +
              ' Se quem está na frente também pontuar, precisa mais.</p>' : '') +
            '<div class="meu-barra" role="img" aria-label="Você tem ' + pctLider + '% do XP do líder"><i style="width:' + pctLider + '%"></i></div>' +
            '<p>Você tem <b>' + pctLider + '%</b> do XP do líder. ' + diasAteApuracao() + '</p>') +
        (linhaVgv ? '<p class="meu-vgv">' + escHtml(linhaVgv) + '</p>' : '') +
        (linhaVendaDia ? '<p class="meu-venda-dia">' + escHtml(linhaVendaDia) + '</p>' : '') +
        (defesa ? '<p class="meu-defesa">' + escHtml(defesa) + '</p>' : '') +
        '<div class="meu-acoes"><button type="button" id="verMeuResultado">👤 Ver meu resultado</button>' +
        '<button type="button" id="copiarMinhaPosicao">📋 Copiar minha posição</button>' +
        '<a id="whatsMinhaPosicao" target="_blank" rel="noopener" href="https://wa.me/?text=' +
        encodeURIComponent(textoCompartilhar) + '">💬 WhatsApp</a>' +
        '<button type="button" id="trocarMeuNome">Trocar nome</button></div>' +
        '<select id="meuNomeSelect" aria-label="Quem é você no ranking" hidden>' + opcoes + '</select>';
      var vm = el('verMeuResultado');
      if (vm) vm.addEventListener('click', function () {
        var sel = el('personSelect');
        if (sel) { sel.value = eu.name; sel.dispatchEvent(new Event('change', { bubbles: true })); }
        var tab = document.querySelector('[data-tab="professional"]');
        if (tab) tab.click();
      });
      var tm = el('trocarMeuNome');
      if (tm) tm.addEventListener('click', function () {
        var s2 = el('meuNomeSelect'); if (s2) { s2.hidden = false; s2.focus(); }
      });
      var cp = el('copiarMinhaPosicao');
      if (cp) cp.addEventListener('click', function () {
        copiarTexto(textoCompartilhar, cp, '📋 Copiar minha posição');
      });
    }
    var sel2 = el('meuNomeSelect');
    if (sel2) sel2.addEventListener('change', function () {
      try { sel2.value ? localStorage.setItem(MEU_KEY, sel2.value) : localStorage.removeItem(MEU_KEY); } catch (e) {}
      destacarEu(); updateMobileCards();
    });
    destacarEu();
  }
  function destacarEu() {
    var nome = meuNome();
    document.querySelectorAll('#rankRows tr.clickrow').forEach(function (row) {
      row.classList.toggle('eu', !!nome && row.dataset.person === nome);
    });
  }
  // Individual lembra a ultima pessoa vista neste aparelho
  var personSelect = el('personSelect');
  if (personSelect) {
    personSelect.addEventListener('change', function () {
      try { if (personSelect.value) localStorage.setItem(ULTIMA_KEY, personSelect.value); } catch (e) {}
    });
    var restaurar = function () {
      try {
        var ultima = localStorage.getItem(ULTIMA_KEY);
        if (ultima && personSelect.value !== ultima &&
            Array.prototype.some.call(personSelect.options, function (o) { return o.value === ultima; })) {
          personSelect.value = ultima;
          personSelect.dispatchEvent(new Event('change', { bubbles: true }));
        }
      } catch (e) {}
    };
    new MutationObserver(restaurar).observe(personSelect, { childList: true });
    setTimeout(restaurar, 1200);
  }
  document.addEventListener('click', function (e) {
    var alvo = e.target.closest ? e.target.closest('[data-person],[data-mobile-person]') : null;
    var nome = alvo && (alvo.getAttribute('data-person') || alvo.getAttribute('data-mobile-person'));
    if (nome) { try { localStorage.setItem(ULTIMA_KEY, nome); } catch (err) {} }
  }, true);
  // Quando a tabela muda (busca/filtro/atualizar), meu card acompanha
  var rankRowsEl = el('rankRows');
  if (rankRowsEl) new MutationObserver(function () { atualizarMeuRanking(); }).observe(rankRowsEl, { childList: true });

  /* ---------- 3) Checklist de fechamento 31/12 ---------- */
  function loadChecks() {
    try { return JSON.parse(localStorage.getItem(CHECK_KEY) || '{}') || {}; }
    catch (e) { return {}; }
  }
  function saveChecks(state) {
    try { localStorage.setItem(CHECK_KEY, JSON.stringify(state)); } catch (e) { /* sem persistência */ }
  }

  var management = el('management');
  if (management) {
    var checkBox = document.createElement('div');
    checkBox.className = 'checklist';
    checkBox.id = 'checklist3112';
    var itemsHtml = CHECK_ITEMS.map(function (item) {
      return '<label class="check-item" data-check-item="' + item[0] + '">' +
        '<input type="checkbox" data-check="' + item[0] + '"><span>' + escHtml(item[1]) + '</span></label>';
    }).join('');
    checkBox.innerHTML =
      '<h2>✅ Checklist de fechamento — apuração final 31/12/2026</h2>' +
      '<p class="muted" id="checklistProgress"></p>' + itemsHtml +
      '<p class="muted" style="font-size:12px;margin-top:10px">As caixinhas ficam salvas neste aparelho. ' +
      'Desconto de falta só entra em 31/12, de uma vez — até lá o ranking parcial não desconta faltas.</p>' +
      '<div class="toolbar"><button class="btn small" type="button" id="checklistReset">Desmarcar tudo</button></div>';
    var auditTitle = Array.prototype.find.call(management.querySelectorAll('h2'), function (h) {
      return /Histórico de alterações/.test(h.textContent);
    });
    if (auditTitle) management.insertBefore(checkBox, auditTitle);
    else management.appendChild(checkBox);

    var renderChecks = function () {
      var state = loadChecks();
      var done = 0;
      checkBox.querySelectorAll('[data-check]').forEach(function (input) {
        var on = !!state[input.getAttribute('data-check')];
        input.checked = on;
        if (on) done++;
        input.closest('.check-item').classList.toggle('done', on);
      });
      el('checklistProgress').textContent = done + ' de ' + CHECK_ITEMS.length + ' itens concluídos' +
        (done === CHECK_ITEMS.length ? ' — fechamento pronto para homologar 🏆' : '.');
    };
    checkBox.addEventListener('change', function (event) {
      var input = event.target.closest('[data-check]');
      if (!input) return;
      var state = loadChecks();
      state[input.getAttribute('data-check')] = input.checked;
      saveChecks(state);
      renderChecks();
    });
    el('checklistReset').addEventListener('click', function () {
      saveChecks({});
      renderChecks();
    });
    renderChecks();
  }

  /* ---------- 4) Simulador de cancelamento ---------- */
  if (management) {
    var simBox = document.createElement('div');
    simBox.className = 'simulator';
    simBox.id = 'simuladorCancelamento';
    simBox.innerHTML =
      '<h2>🧮 Simulador de cancelamento</h2>' +
      '<p class="muted">Escolha a pessoa e o valor de um contrato que cancelaria. ' +
      'A simulação mostra o impacto no XP pelo VGV e na posição — <b>não altera a base oficial</b> nem o ranking de ninguém.</p>' +
      '<div class="form-grid">' +
      '<div class="field"><label for="simPerson">Profissional</label><select id="simPerson"></select></div>' +
      '<div class="field"><label for="simValue">Valor do cancelamento (R$)</label>' +
      '<input id="simValue" type="number" min="0" step="1000" placeholder="Ex.: 120000"></div>' +
      '</div>' +
      '<div class="toolbar"><button class="btn primary" type="button" id="simRun">Simular impacto</button></div>' +
      '<div class="sim-result" id="simResult" role="status" aria-live="polite"></div>';
    var checkEl = el('checklist3112');
    if (checkEl && checkEl.parentNode === management) management.insertBefore(simBox, checkEl.nextSibling);
    else management.appendChild(simBox);

    var fillSimPeople = function () {
      var select = el('simPerson');
      if (!select || typeof people === 'undefined' || !people.length) return;
      var current = select.value;
      var names = people.slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
      select.innerHTML = names.map(function (p) {
        return '<option value="' + escHtml(p.name) + '">' + escHtml(p.name) + ' (' + escHtml(p.role) + ')</option>';
      }).join('');
      if (names.some(function (p) { return p.name === current; })) select.value = current;
    };

    el('simRun').addEventListener('click', function () {
      var result = el('simResult');
      if (typeof people === 'undefined' || !people.length || typeof xp !== 'function' || typeof ranking !== 'function') {
        result.textContent = 'A base ainda não carregou. Atualize o ranking e tente de novo.';
        return;
      }
      var name = el('simPerson').value;
      var value = Number(el('simValue').value || 0);
      var p = people.find(function (x) { return x.name === name; });
      if (!p) { result.textContent = 'Escolha um profissional.'; return; }
      if (!value || value <= 0) { result.textContent = 'Informe o valor do cancelamento em reais.'; return; }
      var factor = { CAPTADOR: 1.4, CONSULTOR: 1.2, CLOSER: 1 }[p.role] || 1;
      var capped = Math.min(value, Number(p.vgv_gross_total || 0));
      var loss = Math.round(capped * factor);
      var list = ranking();
      var currentPos = list.findIndex(function (x) { return x.name === p.name; }) + 1;
      var currentXP = xp(p);
      var simXP = Math.max(0, currentXP - loss);
      var simPos = list.filter(function (x) { return x.name !== p.name && xp(x) > simXP; }).length + 1;
      var leader = list[0];
      var leaderXP = leader && leader.name !== p.name ? xp(leader) : simXP;
      var gap = Math.max(0, leaderXP - simXP);
      result.innerHTML =
        '<b>Simulação (sem alterar a base oficial):</b><br>' +
        escHtml(p.name) + ' (' + escHtml(p.role) + ') — cancelamento de ' + moneyFmt(capped) +
        (capped < value ? ' (limitado ao VGV líquido atual de ' + moneyFmt(p.vgv_gross_total) + ')' : '') + '<br>' +
        'XP perdido pelo VGV: <b>−' + numFmt(loss) + ' XP</b> (' + numFmt(factor * 1000) + ' XP por R$ 1.000)<br>' +
        'XP total: ' + numFmt(currentXP) + ' → <b>' + numFmt(simXP) + ' XP</b><br>' +
        'Posição: ' + currentPos + 'º → <b>' + simPos + 'º</b>' +
        (simPos === currentPos ? ' (não muda de posição)' : '') + '<br>' +
        (simPos === 1 ? 'Continuaria na liderança da BMW X1 🏆' :
          'Distância pro líder (' + escHtml(leader ? leader.name : '—') + '): ' + numFmt(gap) + ' XP') +
        '<br><small>Só o XP pelo VGV foi recalculado; bônus dependentes de VGV (TOP, eficiência, entrada) não entram nesta simulação.</small>';
    });

    fillSimPeople();
    var simTimer = setInterval(function () {
      fillSimPeople();
      if (typeof people !== 'undefined' && people.length) clearInterval(simTimer);
    }, 1500);
    setTimeout(function () { clearInterval(simTimer); }, 60000);
  }

  /* ---------- Observadores: carimbo + cards acompanham o ranking ---------- */
  var statusEl = el('publicLoadStatus');
  if (statusEl) new MutationObserver(updateStamp).observe(statusEl, { childList: true, characterData: true, subtree: true });
  var rowsEl = el('rankRows');
  if (rowsEl) new MutationObserver(function () { updateMobileCards(); updateStamp(); })
    .observe(rowsEl, { childList: true });
  /* ---------- Volta 12: link direto por aba ----------
     #ranking, #profissional e #mural abrem na aba certa pra equipe;
     #gestao e #regras só abrem pra gestor (nav já barra, aqui nem
     tentamos pra não vazar a tela). Trocar de aba muda o endereço e o
     voltar do celular volta de aba em vez de sair do app. */
  var ABA_POR_HASH = { ranking: 'ranking', profissional: 'professional', mural: 'arena', arena: 'arena', gestao: 'management', regras: 'rules', login: 'login' };
  var HASH_POR_ABA = { ranking: 'ranking', professional: 'profissional', arena: 'mural', management: 'gestao', rules: 'regras', login: 'login' };
  var TITULO_POR_ABA = { ranking: 'Ranking geral', professional: 'Profissional', arena: 'Arena • Mural', management: 'Gestão', rules: 'Regras', login: 'Login dos gestores' };
  var tituloBase = document.title;
  var linkInicialAplicado = false;
  var aplicandoHash = false;
  function abaAtual() {
    var v = document.querySelector('.view:not(.hidden)');
    return v ? v.id : null;
  }
  function podeAbrir(id) {
    if (typeof accessGranted === 'undefined' || !accessGranted) return false;
    if ((id === 'management' || id === 'rules') && !(typeof admin !== 'undefined' && admin)) return false;
    return !!document.getElementById(id);
  }
  function refletirAbaNoEndereco(empurrar) {
    var id = abaAtual();
    if (!id || !HASH_POR_ABA[id]) return;
    document.title = TITULO_POR_ABA[id] + ' · ' + tituloBase;
    var alvo = '#' + HASH_POR_ABA[id];
    if (location.hash === alvo) return;
    try {
      if (empurrar) history.pushState(null, '', alvo);
      else history.replaceState(null, '', alvo);
    } catch (e) { /* file:// antigo: sem endereço, app segue igual */ }
  }
  function abrirDoHash() {
    var chave = (location.hash || '').replace(/^#/, '').toLowerCase();
    var id = ABA_POR_HASH[chave];
    if (!id) { refletirAbaNoEndereco(false); return; }
    if (!podeAbrir(id)) { refletirAbaNoEndereco(false); return; }
    if (abaAtual() === id) { refletirAbaNoEndereco(false); return; }
    aplicandoHash = true;
    try { nav(id); } finally { aplicandoHash = false; }
    refletirAbaNoEndereco(false);
  }
  function aplicarLinkInicial() {
    if (linkInicialAplicado) return;
    if (typeof accessGranted === 'undefined' || !accessGranted) return;
    linkInicialAplicado = true;
    abrirDoHash();
  }
  new MutationObserver(aplicarLinkInicial).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  var esperaLink = setInterval(function () {
    aplicarLinkInicial();
    if (linkInicialAplicado) clearInterval(esperaLink);
  }, 400);
  setTimeout(function () { clearInterval(esperaLink); linkInicialAplicado = true; }, 15000);
  window.addEventListener('hashchange', function () {
    if (!linkInicialAplicado) return;
    abrirDoHash();
  });
  document.querySelectorAll('.view').forEach(function (v) {
    new MutationObserver(function () {
      if (!linkInicialAplicado || aplicandoHash) return;
      if (!v.classList.contains('hidden')) refletirAbaNoEndereco(true);
    }).observe(v, { attributes: true, attributeFilter: ['class'] });
  });

  updateStamp();
  updateMobileCards();
})();
