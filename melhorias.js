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
    '.sim-result:empty{display:none}'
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
      html += '<small>Ranking provisório até a apuração final de 31/12/2026.</small>';
    }
    stampBox.innerHTML = html;
  }

  /* ---------- 2) Cards do top 10 no celular ---------- */
  var mobileBox = document.createElement('div');
  mobileBox.id = 'mobileTop10';
  mobileBox.setAttribute('aria-label', 'Top 10 do ranking');
  var tableWrap = rankingSection ? rankingSection.querySelector('.table-wrap') : null;
  if (tableWrap && tableWrap.parentNode) tableWrap.parentNode.insertBefore(mobileBox, tableWrap);

  function updateMobileCards() {
    var rows = document.querySelectorAll('#rankRows tr.clickrow');
    if (!rows.length) { mobileBox.innerHTML = ''; return; }
    var html = '<p class="mobile-note">Top 10 no celular — toque num card para ver o resultado individual. Tabela completa no computador.</p>';
    Array.prototype.slice.call(rows, 0, 10).forEach(function (row) {
      var c = row.querySelectorAll('td');
      if (c.length < 11) return;
      var t = function (i) { return c[i].textContent.trim(); };
      html += '<button type="button" class="mcard" data-mobile-person="' + escHtml(row.dataset.person || t(2)) + '">' +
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
    mobileBox.innerHTML = html;
    mobileBox.querySelectorAll('[data-mobile-person]').forEach(function (card) {
      card.addEventListener('click', function () {
        var name = card.getAttribute('data-mobile-person');
        var row = document.querySelector('#rankRows tr[data-person="' + CSS.escape(name) + '"]');
        if (row) row.click();
      });
    });
  }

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
  updateStamp();
  updateMobileCards();
})();
