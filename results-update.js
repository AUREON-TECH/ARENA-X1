'use strict';
(function(){
 const style=document.createElement('style');
 style.textContent=`
 #arenaRulesSummary{margin:12px 0;padding:14px;border:1px solid #8a6d2f;border-radius:14px;background:linear-gradient(120deg,#17130a,#0d0d10);color:#f5ead2}
 #arenaRulesSummary h3{margin:0 0 6px;color:#f0c56a;font-size:16px}
 #arenaRulesSummary p{margin:4px 0;font-size:13px;line-height:1.55;color:#e8dfca}
 #arenaRace{margin:12px 0;padding:14px;border:1px solid #3a3a42;border-radius:14px;background:#101014;color:#fff}
 #arenaRace h3{margin:0 0 10px;color:#f0c56a;font-size:15px}
 .race-row{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(80px,2fr) auto;gap:10px;align-items:center;margin:8px 0;font-size:13px}
 .race-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 .race-bar{height:10px;border-radius:99px;background:#26262e;overflow:hidden;min-width:0}
 .race-fill{height:100%;border-radius:99px;background:linear-gradient(90deg,#8a6d2f,#f0c56a)}
 .race-xp{font-variant-numeric:tabular-nums;white-space:nowrap}
 #cancelCard{margin:14px 0;padding:14px;border:1px solid #7a2e2e;border-radius:14px;background:#1a0f10;color:#f6e3e3}
 #cancelCard h3{margin:0 0 6px;color:#ff9a9a;font-size:16px}
 #cancelCard p{margin:4px 0;font-size:13px;line-height:1.55}
 #cancelCard table{width:100%;border-collapse:collapse;margin-top:8px;font-size:13px}
 #cancelCard th,#cancelCard td{padding:7px 8px;border-top:1px solid #4a2626;text-align:left}
 #cancelCard td.num,#cancelCard th.num{text-align:right;font-variant-numeric:tabular-nums}
 #resultsImporter{margin:17px 0;padding:14px;border:1px solid #8a6d2f;border-radius:12px;background:#17130a;color:#f5ead2}
 #resultsImporter summary{cursor:pointer;font-weight:800;color:#f0c56a}
 #resultsImporter .muted{color:#d8cdb2}
 @media(max-width:640px){.race-row{grid-template-columns:minmax(0,1fr) auto}.race-bar{grid-column:1/-1;order:3}}
 `;
 document.head.appendChild(style);
 const esc2=x=>String(x??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const fmt2=new Intl.NumberFormat('pt-BR');

 // Resumo de regras + declaração líquido de cancelamentos, visível no ranking
 const rankingPanelEl=document.getElementById('ranking');
 if(rankingPanelEl&&!document.getElementById('arenaRulesSummary')){
  const box=document.createElement('div');box.id='arenaRulesSummary';
  box.innerHTML='<h3>🏆 Campanha BMW X1 2012 · 01/07 a 31/12/2026</h3>'+
  '<p><b>Ranking líquido de cancelamentos:</b> venda cancelada <b>não pontua</b> — todo cancelamento é tirado da conta. Na aba individual, cada pessoa vê os próprios cancelamentos.</p>'+
  '<p><b>XP pelo VGV líquido:</b> captador 1.400 XP · consultoria 1.200 XP · closer 1.000 XP a cada R$ 1.000. Resultado da pessoa soma <b>todas as salas</b> (DREAMS HOUSE + ROMANTIC + SALA CAPITAL), sem duplicar casal.</p>'+
  '<p><b>Presença e pontualidade:</b> 50.000 XP por dia corrido desde a entrada/retorno na campanha; faltas e atrasos são descontados por Raphael ou Luis, com justificativa.</p>'+
  '<p><b>TOP mensal por função:</b> 1º 600.000 · 2º 400.000 · 3º 200.000 XP (crédito automático de julho a outubro).</p>'+
  '<p><b>Só captadores:</b> renda média mensal dos casais qualificados 300/200/100 mil XP · casais qualificados/mês, só a maior faixa: acima de 20 = 100 mil, 25 = 140 mil, 30 = 170 mil, 35 = 200 mil, 40 = 240 mil, 45 = 270 mil, 50 = 300 mil, 55 = 340 mil, 60 = 370 mil, 65 = 400 mil XP.</p>'+
  '<p><b>Só consultores:</b> eficiência (vendas ÷ atendimentos), exige VGV líquido acumulado de pelo menos R$ 3 milhões, só a maior faixa: 20% = 600 mil até 60% ou mais = 2.400.000 XP.</p>'+
  '<p><b>Só closers:</b> entrada efetiva, exige VGV líquido de pelo menos R$ 3 milhões e <b>só o Luis lança</b>: acima de 3% = 1.000.000 até acima de 10% = 2.400.000 XP, só a maior faixa.</p>'+
  '<p><b>Uma pessoa, uma função oficial:</b> só conta a função oficial de cada profissional. Entrada em outra função não soma e não aparece na classificação — fica listada na Gestão como "fora da função oficial", para auditoria. <b>Alex de Mendes Brito conta só como consultor</b> (a entrada dele como closer não conta). <b>Taina Joice Silva Souza virou consultora</b> — pela regra do último resultado do consultor, ela fica na campanha e pontua como consultora.</p>'+
  '<p><b>Não pontua:</b> meeting ministrado e ticket médio. <b>Equiparação de entrada:</b> quem entra novo entra com o mesmo resultado do último colocado do mês passado — os novos de dezembro recebem como base o XP do último colocado no fechamento de novembro/2026, somado ao resultado próprio de dezembro, em parcela separada para auditoria, sem alterar o VGV. Felipe: início provisório em 04/07/2026 até confirmar a admissão. <b>Apuração final em 31/12/2026</b>, com todos os cancelamentos excluídos e o ranking recalculado.</p>';
  const podium=document.getElementById('podium');
  rankingPanelEl.insertBefore(box,podium);
  const race=document.createElement('div');race.id='arenaRace';
  race.innerHTML='<h3>🏁 Corrida pela BMW X1 — distância pro líder</h3><div id="arenaRaceRows"><p class="muted">Carregando…</p></div>';
  rankingPanelEl.insertBefore(race,podium.nextSibling);
 }
 function drawRace(){
  const el=document.getElementById('arenaRaceRows');if(!el||typeof ranking!=='function'||!people.length)return;
  const top=ranking().slice(0,5);const leader=approvalsAvailable?xp(top[0]):baseXP(top[0]);
  el.innerHTML=top.map((p,i)=>{const v=approvalsAvailable?xp(p):baseXP(p);const pct=leader>0?Math.max(2,Math.round(100*v/leader)):0;
   return '<div class="race-row"><span class="race-name">'+(i+1)+'º '+esc2(p.name)+' <small>('+esc2(p.role)+')</small></span><span class="race-bar"><span class="race-fill" style="display:block;width:'+pct+'%"></span></span><span class="race-xp">'+fmt2.format(v)+' XP'+(i===0?' 👑':' · faltam '+fmt2.format(leader-v))+'</span></div>'}).join('');
 }
 const rankRows=document.getElementById('rankRows');
 if(rankRows)new MutationObserver(drawRace).observe(rankRows,{childList:true});
 drawRace();setTimeout(drawRace,800);setTimeout(drawRace,2500);

 // Cancelamentos na aba individual
 function drawCancels(){
  const body=document.getElementById('personBody');const sel=document.getElementById('personSelect');
  if(!body||!sel||!people.length)return;
  const p=people.find(x=>x.name===sel.value);if(!p)return;
  const old=document.getElementById('cancelCard');if(old)old.remove();
  const months=(p.months||[]).filter(m=>Number(m.cancels||0)>0||Number(m.cancel_vgv||0)>0);
  const total=months.reduce((n,m)=>n+Number(m.cancels||0),0);
  const totalVgv=months.reduce((n,m)=>n+Number(m.cancel_vgv||0),0);
  const card=document.createElement('div');card.id='cancelCard';
  if(!months.length){
   card.innerHTML='<h3>🚫 Cancelamentos</h3><p>Nenhum cancelamento registrado para você no período da campanha. Seu resultado já é líquido: cancelamento não pontua.</p>';
  }else{
   const mn=['Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
   card.innerHTML='<h3>🚫 Seus cancelamentos — não pontuam</h3>'+
   '<p><b>'+fmt2.format(total)+' contrato(s) cancelado(s)</b> · '+money.format(totalVgv)+' fora da conta. O ranking é líquido: esses valores já foram tirados do seu VGV e do seu XP.</p>'+
   '<table><thead><tr><th>Mês</th><th>Salas</th><th class="num">Cancelados</th><th class="num">Valor fora da conta</th></tr></thead><tbody>'+
   months.map(m=>{const rooms=m.cancel_rooms?Object.entries(m.cancel_rooms).map(([r,n])=>esc2(r)+' ('+n+')').join(', '):'—';
    const label=mn[MONTHS.indexOf(m.month)]||m.month;
    return '<tr><td>'+esc2(label)+'/2026</td><td>'+rooms+'</td><td class="num">'+fmt2.format(m.cancels||0)+'</td><td class="num">'+money.format(m.cancel_vgv||0)+'</td></tr>'}).join('')+
   '</tbody></table>';
  }
  body.appendChild(card);
 }
 const personBody=document.getElementById('personBody');
 if(personBody)new MutationObserver(()=>{if(!document.getElementById('cancelCard'))drawCancels()}).observe(personBody,{childList:true});
 const personSelect=document.getElementById('personSelect');
 if(personSelect)personSelect.addEventListener('change',()=>setTimeout(drawCancels,50));

 // Importador de resultados (gestão): CSVs das salas -> snapshot líquido de cancelamentos
 const management=document.getElementById('management');
 if(!management)return;
 const section=document.createElement('section');section.id='resultsImporter';
 section.innerHTML='<details><summary>🔄 Atualizar resultados — CSVs das salas (líquido de cancelamentos)</summary>'+
 '<p class="muted">Selecione os arquivos de controle de sala (DREAMS HOUSE, ROMANTIC, SALA CAPITAL). O app soma a pessoa independente da sala, tira todo cancelamento da pontuação e guarda os cancelamentos pra aba individual. Nenhum nome de cliente é salvo.</p>'+
 '<div class="form-grid"><div class="field full"><label for="resultsFiles">Arquivos CSV das salas</label><input id="resultsFiles" type="file" accept=".csv" multiple></div></div>'+
 '<div class="toolbar"><button class="btn" type="button" id="resultsPreview">Conferir cálculo</button><button class="btn primary" type="button" id="resultsPublish" disabled>Publicar resultados</button><button class="btn" type="button" id="resultsDownload" disabled>Baixar base calculada</button></div>'+
 '<p class="muted" id="resultsStatus" role="status"></p></details>';
 management.insertBefore(section,management.querySelector('.form-grid'));
 // Painel Gestão: função oficial única por pessoa (auditoria, sem apagar histórico)
 const rolePanel=document.createElement('section');rolePanel.id='officialRolePanel';
 rolePanel.style.cssText='margin:17px 0;padding:14px;border:1px solid #8a6d2f;border-radius:12px;background:#17130a;color:#f5ead2';
 rolePanel.innerHTML='<details><summary style="cursor:pointer;font-weight:800;color:#f0c56a">👤 Função oficial — uma pessoa, uma função que conta</summary>'+
 '<p class="muted" style="color:#d8cdb2">Só a função oficial pontua e aparece na classificação. Entradas em outra função ficam <b>fora da função oficial</b>: não somam, não aparecem no ranking e ficam aqui para auditoria, sem apagar histórico.</p>'+
 '<p><b>Definido pela gestão em 20/12/2026:</b></p><ul>'+
 '<li><b>ALEX DE MENDES BRITO — função oficial: CONSULTOR.</b> A entrada como CLOSER está fora da função oficial: não conta, não soma, não aparece na classificação.</li>'+
 '<li><b>TAINA JOICE SILVA SOUZA — função oficial: CONSULTORA</b> (virou consultora; regra do último resultado do consultor). A entrada como promotora/captadora não classifica.</li>'+
 '<li><b>Removidos da campanha em 20/12/2026 a pedido do Raphael (41 nomes, incluindo Marcos Leandro Muniz):</b> MARCOS LEANDRO MUNIZ, BARBARA LOIOLA LIMA SILVA, CLACION DE SOUZA BRAGA FILHO, DAVID MONTE SIAO DA SILVA, FRANCISCO ANTONIO RODRIGUES, GABRIEL LOURENCO BICALHO ALESS, IVANILSON LUIZ AGUIAR LIMA, JAIRO SILVA MARTINI, JONATAS FRANCA DA SILVA, JOSE ADEMIR SILVA TAVARES, JOAO VITOR DA SILVA FRANCISCO, MANARA ALEXANDRE SOUSA, MARCIO ALFAIA, MATEUS SANTOS SANTA ROSA, MONICA BEATRIZ PEREIRA LOPES, RAFAEL HENRIQUE MEDEIROS, RAPHAEL BUENO DA SILVA, WEENA ALVES MENEZES, ANTONIO PEREIRA JUNIOR, BIANCA DUARTE, CAROLINE DA SILVA TAVARES, FELIPE DE SOUZA GRACIANO, JANAINA SANCHES SANTANA, MEG DE LOIOLA LIMA, PEDRO IVO CARVALHO DOS SANTOS, RENATA DORADO, THAMIRES FERNANDES MOREIRA, WILLIAM HUMBERTO DOS SANTOS, GABRIELLA FURTADO GOMES FIGUEI, BRENDA KEROLAYNE OLIVEIRA DOS, DANIEL MARCOS ROCHA DE OLIVEIR, FABIANE FERREIRA TAVARES, FABRICIO LELIS BIGNARDI, JOSE NETO, KARINA FONTAN NASCIMENTO, KIMBERLY CRISTINA TAVARES, MARCEL VINICIUS DORADO EUGENI, MARCELO DE FREITAS MATHEUS, PETERSON GUERREIRO, RUTEMBERG CORREIA, JOAO PAULO LEAO FERNANDES. Fora do ranking, Corrida e individual; histórico preservado para auditoria.</li>'+
 '<li id="entryEqualizationInfo"><b>Equiparação de entrada dos novos de dezembro:</b> base = XP do último colocado no fechamento de novembro/2026, somada ao resultado próprio de dezembro (parcela separada na coluna EQUIPARAÇÃO e no individual). Carregando o valor calculado…</li>'+
 '<li><b>Novos das planilhas incluídos:</b> EUGENIO PEIXOTO WANDERLEY (closer), ELIZABETH KYARA DA SILVA RODRI (consultora), LAURENA ALVES DE SOUZA (consultora), VICTOR LUCAS DA SILVA (consultor) e JULIO CESAR MIGLIOLI (closer) — primeira aparição em dezembro, meses calculados dos CSVs até 19/12/2026, presença desde o primeiro registro (provisório). No importador, quem estiver nas planilhas e ainda não estiver na classificação entra automaticamente na função da planilha, exceto removidos e fora da função oficial.</li></ul>'+
 '<p><b>Aguardando definição da função oficial</b> (aparecem em mais de uma função nos CSVs das salas até 19/12; enquanto não definir, vale a função que já está na lista oficial do app e a outra fica fora da função oficial no importador):</p><ul>'+
 ['JESSICA DE LIMA RIBEIRO — CONSULTOR, CLOSER','LUIS ALVES DO AMARAL NETO — CLOSER, CONSULTOR','STELLA CHRISTY DIAS — CONSULTOR, CLOSER'].map(n=>'<li>'+n+'</li>').join('')+
 '</ul><p class="muted" style="color:#d8cdb2">Nomes como vêm nos CSVs (alguns truncados na origem). Defina a função oficial de cada um com a gestão para travar no app igual ao Alex.</p></details>';
 management.insertBefore(rolePanel,section);
 let payload=null;
 const status=t=>{document.getElementById('resultsStatus').textContent=t};
 function parseCsv(text){
  const lines=text.split(/\r?\n/);const start=lines.findIndex(l=>l.startsWith('Data de atendimento'));
  if(start<0)throw Error('Cabeçalho não encontrado em um dos arquivos.');
  const split=line=>{const out=[];let cur='',q=false;for(let i=0;i<line.length;i++){const c=line[i];if(q){if(c==='"'){if(line[i+1]==='"'){cur+='"';i++}else q=false}else cur+=c}else if(c==='"')q=true;else if(c===';'){out.push(cur);cur=''}else cur+=c}out.push(cur);return out};
  const head=split(lines[start]).map(h=>h.trim());
  return lines.slice(start+1).filter(l=>/^\d\d\/\d\d\/\d{4}/.test(l)).map(l=>{const v=split(l);const o={};head.forEach((h,i)=>o[h]=v[i]||'');return o});
 }
 const moneyParse=s=>{const n=parseFloat(String(s||'').replace(/[R$\s.]/g,'').replace(',','.'));return Number.isFinite(n)?n:0};
 const tiers=[[65,400000],[60,370000],[55,340000],[50,300000],[45,270000],[40,240000],[35,200000],[30,170000],[25,140000],[20,100000]];
 async function compute(){
  if(!admin)throw Error('Entre como gestor para atualizar.');
  const files=[...document.getElementById('resultsFiles').files];
  if(!files.length)throw Error('Selecione os CSVs das salas.');
  const roomOf=name=>/capital/i.test(name)?'SALA CAPITAL':/romant/i.test(name)?'ROMANTIC':'DREAMS HOUSE';
  const rows=[];
  for(const f of files){
   const buf=await f.arrayBuffer();const text=new TextDecoder('iso-8859-1').decode(buf);
   for(const r of parseCsv(text))rows.push({room:roomOf(f.name),r});
  }
  const byKey=new Map();
  for(const p of people)byKey.set(p.role+'|'+norm(p.name),p);
  const REMOVED_NAMES=new Set(["MARCOS LEANDRO MUNIZ", "BARBARA LOIOLA LIMA SILVA", "CLACION DE SOUZA BRAGA FILHO", "DAVID MONTE SIAO DA SILVA", "FRANCISCO ANTONIO RODRIGUES", "GABRIEL LOURENCO BICALHO ALESS", "IVANILSON LUIZ AGUIAR LIMA", "JAIRO SILVA MARTINI", "JONATAS FRANCA DA SILVA", "JOSE ADEMIR SILVA TAVARES", "JOAO VITOR DA SILVA FRANCISCO", "MANARA ALEXANDRE SOUSA", "MARCIO ALFAIA", "MATEUS SANTOS SANTA ROSA", "MONICA BEATRIZ PEREIRA LOPES", "RAFAEL HENRIQUE MEDEIROS", "RAPHAEL BUENO DA SILVA", "WEENA ALVES MENEZES", "ANTONIO PEREIRA JUNIOR", "BIANCA DUARTE", "CAROLINE DA SILVA TAVARES", "FELIPE DE SOUZA GRACIANO", "JANAINA SANCHES SANTANA", "MEG DE LOIOLA LIMA", "PEDRO IVO CARVALHO DOS SANTOS", "RENATA DORADO", "THAMIRES FERNANDES MOREIRA", "WILLIAM HUMBERTO DOS SANTOS", "GABRIELLA FURTADO GOMES FIGUEI", "BRENDA KEROLAYNE OLIVEIRA DOS", "DANIEL MARCOS ROCHA DE OLIVEIR", "FABIANE FERREIRA TAVARES", "FABRICIO LELIS BIGNARDI", "JOSE NETO", "KARINA FONTAN NASCIMENTO", "KIMBERLY CRISTINA TAVARES", "MARCEL VINICIUS DORADO EUGENI", "MARCELO DE FREITAS MATHEUS", "PETERSON GUERREIRO", "RUTEMBERG CORREIA", "JOAO PAULO LEAO FERNANDES"]); // removidos em 20/12/2026 a pedido do Raphael
  const isRemovedName=name=>{const n=norm(name);return REMOVED_NAMES.has(n)||[...REMOVED_NAMES].some(r=>r.length>=12&&(n.startsWith(r)||r.startsWith(n)))};
  const OFFICIAL_ROLE_IMP={'ALEX DE MENDES BRITO':'CONSULTOR','TAINA JOICE SILVA SOUZA':'CONSULTOR'};
  const newPeople=new Map(); // novos das planilhas ainda fora da classificação: entram na função da planilha
  const agg=new Map();let maxDate='',totalCasais=0,totalCancels=0;const unmatched=new Map();
  const field={CAPTADOR:'Promotor de marketing',CONSULTOR:'Liner',CLOSER:'Closer'};
  for(const {room,r} of rows){
   const d=r['Data de atendimento'].trim();const iso=d.slice(6)+'-'+d.slice(3,5)+'-'+d.slice(0,2);
   if(iso<'2026-07-01'||iso>'2026-12-31')continue;
   if(iso>maxDate)maxDate=iso;totalCasais++;
   const month=iso.slice(0,7);const valor=moneyParse(r['Valor vendido']);
   const parts=String(r['Status do contrato']||'').split('#').map(x=>norm(x));
   const ativo=parts.filter(x=>x==='ATIVO').length;
   const canc=parts.filter(x=>x.startsWith('CANCEL')).length;
   const tot=ativo+canc;
   const vgvLiq=tot>0?valor*ativo/tot:0;
   const vgvCanc=tot>0?valor*canc/tot:0;
   totalCancels+=canc;
   for(const role of Object.keys(field)){
    const name=norm(r[field[role]]);if(!name)continue;
    let person=null;
    if(isRemovedName(name)){const uk=role+'|'+name;unmatched.set(uk,(unmatched.get(uk)||0)+1);continue}
    if(name==='TAINA JOICE SILVA SOUZA')person=byKey.get('CONSULTOR|'+name);
    else if(OFFICIAL_ROLE_IMP[name]&&OFFICIAL_ROLE_IMP[name]!==role){const uk=role+'|'+name;unmatched.set(uk,(unmatched.get(uk)||0)+1);continue}
    else person=byKey.get(role+'|'+name);
    if(!person){
     // Novo nas planilhas: inclui na classificação, salvo se já entrou em outra
     // função neste import ou já existe na base em outra função (aguarda definição).
     const other=[...newPeople.values()].find(x=>norm(x.name)===name)||people.find(x=>norm(x.name)===name);
     if(other&&other.role!==role){const uk=role+'|'+name;unmatched.set(uk,(unmatched.get(uk)||0)+1);continue}
     const nk=role+'|'+name;
     if(!newPeople.has(nk))newPeople.set(nk,{name,role,assiduity_start:iso,first_record_date:iso,admission_date:null,entry_baseline_xp:0,months:[]});
     person=newPeople.get(nk);
     if(iso<person.first_record_date){person.first_record_date=iso;person.assiduity_start=iso}
    }
    const key=person.role+'|'+person.name+'|'+month;
    if(!agg.has(key))agg.set(key,{month,attend:0,q:0,sales:0,vgv_net_est:0,vgv_gross:0,cancels:0,cancel_vgv:0,cancel_rooms:{},rooms:{},renda_q_sum:0,renda_q_n:0});
    const m=agg.get(key);
    m.attend++;m.rooms[room]=(m.rooms[room]||0)+1;
    if(norm(r['Qualificação'])==='Q'){m.q++;const renda=moneyParse(r['Renda']);if(renda>0){m.renda_q_sum+=renda;m.renda_q_n++}}
    m.sales+=ativo;m.vgv_net_est+=vgvLiq;m.vgv_gross+=valor;
    if(canc>0){m.cancels+=canc;m.cancel_vgv+=vgvCanc;m.cancel_rooms[room]=(m.cancel_rooms[room]||0)+canc}
   }
  }
  const records=[...people,...newPeople.values()].map(p=>{
   const months=MONTHS.map(month=>{
    const m=agg.get(p.role+'|'+p.name+'|'+month)||{month,attend:0,q:0,sales:0,vgv_net_est:0,vgv_gross:0,cancels:0,cancel_vgv:0,cancel_rooms:{},rooms:{},renda_q_sum:0,renda_q_n:0};
    return {month,attend:m.attend,q:m.q,sales:m.sales,
     vgv_net_est:Math.round(m.vgv_net_est*100)/100,vgv_gross:Math.round(m.vgv_gross*100)/100,
     cancels:m.cancels,cancel_vgv:Math.round(m.cancel_vgv*100)/100,cancel_rooms:m.cancel_rooms,rooms:m.rooms,
     renda_q_avg:m.renda_q_n?Math.round(m.renda_q_sum/m.renda_q_n):0,
     ticket_avg:m.sales?Math.round(m.vgv_net_est/m.sales):0,
     suggested:{top:0,casais:p.role==='CAPTADOR'?(tiers.find(t=>m.q>t[0])?.[1]||0):0}};
   });
   const netTotal=months.reduce((n,m)=>n+m.vgv_net_est,0);
   const factor={CAPTADOR:1.4,CONSULTOR:1.2,CLOSER:1}[p.role]||1;
   months.forEach(m=>{m.xp_base=Math.round(m.vgv_net_est*factor)});
   return {...p,months,vgv_gross_total:Math.round(netTotal*100)/100,vgv_net_total:Math.round(netTotal*100)/100};
  });
  for(const month of MONTHS.slice(0,4)){ // TOP automático: julho a outubro
   for(const role of Object.keys(field)){
    const cand=records.filter(p=>p.role===role).map(p=>({p,m:p.months.find(x=>x.month===month)})).filter(x=>x.m.vgv_net_est>0).sort((a,b)=>b.m.vgv_net_est-a.m.vgv_net_est);
    cand.slice(0,3).forEach((x,i)=>{x.m.suggested.top=[600000,400000,200000][i]});
   }
  }
  payload={records,data_through:maxDate,status:'liquido_de_cancelamentos',
   notes:['Ranking líquido de cancelamentos: venda cancelada não pontua.','Resultado da pessoa soma todas as salas, sem duplicar casal.','Cancelamentos por pessoa ficam na aba individual.']};
  const officialByName=new Map(records.map(p=>[norm(p.name),p.role]));
  const unmatchedList=[...unmatched.entries()].map(([k,n])=>({role:k.split('|')[0],name:k.split('|')[1],n})).sort((a,b)=>b.n-a.n);
  // Fora da função oficial: a pessoa existe na lista oficial, mas nesta outra função não conta
  // (ex.: ALEX DE MENDES BRITO como CLOSER — oficial é CONSULTOR). Não soma, não classifica.
  const offRole=unmatchedList.filter(u=>officialByName.has(u.name)&&officialByName.get(u.name)!==u.role).map(u=>({...u,official:officialByName.get(u.name)}));
  const removedList=unmatchedList.filter(u=>isRemovedName(u.name));
  const offList=unmatchedList.filter(u=>!officialByName.has(u.name)&&!isRemovedName(u.name));
  return {totalCasais,totalCancels,maxDate,people:records.length,newPeople:[...newPeople.values()].map(x=>x.name+' ('+x.role+')'),unmatched:unmatchedList,offRole,removedList,offList,byRole:Object.fromEntries(['CAPTADOR','CONSULTOR','CLOSER'].map(r=>[r,records.filter(x=>x.role===r).length]))};
 }
 document.getElementById('resultsPreview').onclick=async()=>{
  try{status('Calculando…');const s=await compute();
   status('Conferido: '+fmt2.format(s.totalCasais)+' casais somando as salas, base até '+s.maxDate.split('-').reverse().join('/')+', '+fmt2.format(s.totalCancels)+' contratos cancelados fora da pontuação, '+s.people+' profissionais do ranking ('+s.byRole.CAPTADOR+' captadores, '+s.byRole.CONSULTOR+' consultores, '+s.byRole.CLOSER+' closers).'
   +(s.offRole.length?' 👤 Fora da função oficial (não conta, não soma, não classifica): '+s.offRole.map(u=>u.name+' como '+u.role+' ('+u.n+'x; oficial: '+u.official+')').join('; ')+'.':'')
   +(s.newPeople.length?' ✨ Novos incluídos na classificação: '+s.newPeople.join('; ')+'.':'')
   +(s.removedList.length?' 🚫 Removidos da campanha (fora do ranking): '+s.removedList.map(u=>u.name+' ('+u.role+', '+u.n+'x)').join('; ')+'.':'')
   +(s.offList.length?' ⚠️ '+s.offList.length+' nome(s) dos CSVs fora da lista oficial — ninguém foi apagado, confira: '+s.offList.map(u=>u.name+' ('+u.role+', '+u.n+'x)').join('; '):' Todos os demais nomes dos CSVs estão na lista oficial.'));
   document.getElementById('resultsPublish').disabled=false;document.getElementById('resultsDownload').disabled=false;
  }catch(e){status('Erro: '+e.message)}
 };
 document.getElementById('resultsDownload').onclick=()=>{
  if(!payload)return;const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(payload,null,1)],{type:'application/json'}));
  a.download='arena-x1-base-'+payload.data_through+'.json';a.click();URL.revokeObjectURL(a.href);
 };
 document.getElementById('resultsPublish').onclick=async()=>{
  if(!payload)return;
  if(!confirm('Publicar os resultados líquidos de cancelamentos até '+payload.data_through.split('-').reverse().join('/')+' para todos?'))return;
  try{status('Publicando no banco protegido…');
   const jwt=await window.bmwAppToken?.();if(!jwt)throw Error('Sessão expirada.');
   await rest('/rest/v1/bmw_x1_campaign_snapshot?id=eq.current',{method:'PATCH',headers:{Authorization:'Bearer '+jwt,Prefer:'return=minimal'},body:JSON.stringify({payload})});
   await refresh();status('Resultados publicados! Ranking atualizado, líquido de cancelamentos.');
  }catch(e){status('Não foi possível publicar: '+e.message+' — baixe a base calculada e envie para a gestão aplicar.')}
 };
 const eqTimer=setInterval(()=>{const info=window.__entryEqualization;const el=document.getElementById('entryEqualizationInfo');if(info&&el){el.innerHTML='<b>Equiparação de entrada dos novos de dezembro:</b> '+fmt2.format(info.value)+' XP para cada um dos 5 novos (Eugenio, Elizabeth, Laurena, Victor e Julio) = resultado do último colocado no fechamento de novembro/2026 ('+esc2(info.lastName)+', '+esc2(info.lastRole)+'), somado ao resultado próprio de dezembro. Parcela separada na coluna EQUIPARAÇÃO e na aba individual, para auditoria.';clearInterval(eqTimer)}},700);
 setTimeout(()=>clearInterval(eqTimer),30000);
})();
