/* =========================================================
   talentos.js — Banco de talentos (candidaturas do formulário)
   ========================================================= */
const ETAPAS = [
  {id:'novo',       nome:'Nova',              cls:'warn'},
  {id:'analise',    nome:'Em análise',        cls:'info'},
  {id:'entrevista', nome:'Entrevista',        cls:'rec'},
  {id:'aprovado',   nome:'Aprovada',          cls:'ok'},
  {id:'banco',      nome:'Guardar no banco',  cls:'cat'},
  {id:'descartado', nome:'Não seguiu',        cls:'bad'}
];
const statusCand = c => ETAPAS.find(e=>e.id===(c.status||'novo')) || ETAPAS[0];
let talEtapa = 'todas', talDias = [], talTurnos = [];
let talModo = 'cards'; try{ talModo = localStorage.getItem('sensi-tal-modo') || 'cards'; }catch(e){}
function setTalModo(m){ talModo = m; try{ localStorage.setItem('sensi-tal-modo', m); }catch(e){} renderTalentos(); }
const DIA3 = d => d.slice(0,3).toLowerCase();
const linkForm = () => 'https://controledeclinica.vercel.app/candidatura';
const soDigitos = s => String(s||'').replace(/\D/g,'');
const waLink = t => { let n = soDigitos(t); if(n.length>=10 && !n.startsWith('55')) n = '55'+n; return n ? `https://wa.me/${n}` : ''; };
const estrelas = (n, fn) => `<span class="estrelas">${[1,2,3,4,5].map(i=>`<button type="button" class="${i<=(+n||0)?'on':''}" ${fn?`onclick="${fn}(${i})"`:'tabindex="-1"'} aria-label="${i} estrela${i>1?'s':''}"><svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.6 7.1.7-5.4 4.8 1.6 7L12 17.3 5.8 21.1l1.6-7L2 9.3l7.1-.7z"/></svg></button>`).join('')}</span>`;
const arr = v => Array.isArray(v) ? v : (v ? [v] : []);

function setTalEtapa(id){ talEtapa = id; renderTalentos(); }
function togTal(lista, v){ const a = lista==='d' ? talDias : talTurnos; const i = a.indexOf(v); i>=0 ? a.splice(i,1) : a.push(v); renderTalentos(); }

function renderTalentos(){
  const C = DB.candidatos;
  const q = norm(document.getElementById('talBusca')?.value || '');
  const cont = id => C.filter(c=>(c.status||'novo')===id).length;
  document.getElementById('kpiTal').innerHTML =
    kpi('', IC2.ata, 'Candidaturas', C.length, 'recebidas pelo formulário') +
    kpi('warn', IC.sino, 'Novas', cont('novo'), 'ainda não lidas') +
    kpi('info', IC.cal, 'Em entrevista', cont('entrevista'), cont('analise') ? `${cont('analise')} em análise` : 'agende pelo WhatsApp') +
    kpi('ok', IC.check, 'Aprovadas', cont('aprovado'), `${cont('banco')} guardada${cont('banco')===1?'':'s'} no banco`);

  const kanban = talModo==='kanban';
  document.querySelectorAll('#talModoSeg button').forEach(b=>b.classList.toggle('on', b.dataset.m===talModo));
  document.getElementById('talEtapas').style.display = kanban ? 'none' : '';
  document.getElementById('talCards').style.display = kanban ? 'none' : '';
  document.getElementById('talKanban').style.display = kanban ? '' : 'none';
  document.getElementById('talEtapas').innerHTML = [{id:'todas',nome:'Todas'}, ...ETAPAS].map(e=>{
    const n = e.id==='todas' ? C.length : cont(e.id);
    return `<button class="chipbtn ${talEtapa===e.id?'on':''}" onclick="setTalEtapa('${e.id}')">${e.nome} <span class="n">${n}</span></button>`;
  }).join('');

  const dias = SECOES[2].campos[0].ops, turnos = SECOES[2].campos[1].ops;
  document.getElementById('talFiltros').innerHTML = `<span class="dica" style="align-self:center;margin-right:2px">Disponível em</span>`
    + dias.map(d=>`<button class="chipbtn sm ${talDias.includes(d)?'on':''}" onclick="togTal('d','${d}')">${DIA3(d)}</button>`).join('')
    + `<span style="width:8px"></span>`
    + turnos.map(t=>`<button class="chipbtn sm ${talTurnos.includes(t)?'on':''}" onclick="togTal('t','${t}')">${t.toLowerCase()}</button>`).join('')
    + ((talDias.length||talTurnos.length) ? `<button class="btn xs ghost" style="align-self:center" onclick="talDias=[];talTurnos=[];renderTalentos()">limpar</button>` : '');

  const lista = C.filter(c=>{
    if(!kanban && talEtapa!=='todas' && (c.status||'novo')!==talEtapa) return false;
    if(talDias.some(d=>!arr(c.dias).includes(d))) return false;
    if(talTurnos.some(t=>!arr(c.turnos).includes(t))) return false;
    if(q && !norm([c.nome,c.email,c.telefone,c.instituicao,c.semestre,c.obs,c.vaga,...arr(c.habilidades),...arr(c.ferramentas),...Object.values(c.respostas||{})].join(' ')).includes(q)) return false;
    return true;
  }).sort((a,b)=>{
    const ordem = x => ETAPAS.findIndex(e=>e.id===(x.status||'novo'));
    return ordem(a)-ordem(b) || (+b.nota||0)-(+a.nota||0) || (b.criado||'').localeCompare(a.criado||'');
  });

  if(kanban) return renderKanbanTal(lista);
  const host = document.getElementById('talCards');
  if(!C.length){
    host.innerHTML = `<div class="panel glass" style="grid-column:1/-1">${vazio('Nenhuma candidatura ainda', `Mande o link do formulário para as candidatas. Cada resposta aparece aqui na hora.<div style="margin-top:14px"><button class="btn" onclick="abrirLinkForm()">Pegar o link</button></div>`)}</div>`;
    return;
  }
  if(!lista.length){ host.innerHTML = `<div class="panel glass" style="grid-column:1/-1">${vazio('Ninguém com esse filtro','Tente tirar algum dia, turno ou etapa.')}</div>`; return; }
  host.innerHTML = lista.map(c=>{
    const s = statusCand(c), wa = waLink(c.telefone);
    const quando = c.criado ? dBR(c.criado.slice(0,10)) : '';
    return `<div class="fcard glass talcard" onclick="if(!event.target.closest('a,button'))openCand('${c.id}')">
      <div class="top">
        <div class="avatar">${esc(iniciais(c.nome))}</div>
        <div style="flex:1;min-width:0">
          <div class="freq">${esc(c.vaga||VAGA_PADRAO)}</div>
          <div class="nm">${esc(c.nome)}</div>
          <div class="sub-line">${[c.instituicao, c.semestre].filter(Boolean).map(esc).join(' · ')}</div>
        </div>
        <span class="chip ${s.cls}">${s.nome}</span>
      </div>
      <div class="disp">
        <div class="dias">${SECOES[2].campos[0].ops.map(d=>`<i class="${arr(c.dias).includes(d)?'on':''}" title="${d}">${DIA3(d)[0].toUpperCase()}</i>`).join('')}</div>
        <div class="sub-line">${arr(c.turnos).map(t=>t.toLowerCase()).join(', ') || 'sem turno'}${c.aulas?` · aulas: ${esc(c.aulas.toLowerCase())}`:''}</div>
      </div>
      <div class="meta">${c.inicio?`Pode começar: <b>${esc(c.inicio)}</b><br>`:''}${arr(c.habilidades).length} habilidade${arr(c.habilidades).length===1?'':'s'} · notebook: ${esc((c.notebook||'—').toLowerCase())}${quando?` · recebida em ${quando}`:''}</div>
      <div class="acts">
        ${estrelas(c.nota)}
        <span class="spacer" style="flex:1"></span>
        ${wa?`<a class="btn xs ghost ico" href="${wa}" target="_blank" rel="noopener" title="WhatsApp" aria-label="WhatsApp">${IC_ZAP}</a>`:''}
        <button class="btn xs ghost" onclick="baixarCurriculo('${c.id}')" title="Baixar currículo em PDF">${IC_CV}Currículo</button>
        <button class="btn xs" onclick="openCand('${c.id}')">Ver ficha</button>
      </div>
    </div>`;
  }).join('');
}
function iniciais(n){ const p = String(n||'?').trim().split(/\s+/); return ((p[0]||'')[0]||'?') + (p.length>1 ? (p[p.length-1][0]||'') : ''); }

/* ---------- ficha da candidata ---------- */
let candForm = {status:'novo', nota:0};
function setCandStatus(v){ candForm.status = v; marcaSeg('etapa', v); }
function setCandNota(n){ candForm.nota = candForm.nota===n ? 0 : n; document.getElementById('c-estrelas').innerHTML = estrelas(candForm.nota, 'setCandNota'); }
function valorResp(c, f){
  let v = f.col ? c[f.k] : (c.respostas||{})[f.k];
  if(f.tipo==='check'){
    const extra = (c.respostas||{})[f.k+'_outro'];
    const itens = [...arr(v), ...(extra?[extra]:[])];
    return itens.length ? `<div class="tags">${itens.map(x=>`<span class="chip cat">${esc(x)}</span>`).join('')}</div>` : '';
  }
  if(!v) return '';
  return `<div class="txt">${esc(v)}</div>`;
}
function openCand(id){
  const c = DB.candidatos.find(x=>x.id===id); if(!c) return;
  candForm = {status: c.status||'novo', nota: +c.nota||0};
  const wa = waLink(c.telefone);
  const pular = ['nome'];
  abrir(`${hdr(esc(c.nome), `${esc(c.vaga||VAGA_PADRAO)}${c.criado?' · recebida em '+dBR(c.criado.slice(0,10)):''}`)}
    <div class="mbody">
      <div class="contatos">
        <button class="btn sm" onclick="baixarCurriculo('${c.id}')">${IC_CV}Baixar currículo</button>
        ${c.email?`<a class="btn sm ghost" href="mailto:${esc(c.email)}">${esc(c.email)}</a>`:''}
        ${wa?`<a class="btn sm ghost" href="${wa}" target="_blank" rel="noopener">WhatsApp ${esc(c.telefone)}</a>`:''}
      </div>
      <div class="avaliar">
        <div class="f full"><label>Etapa</label>${seg2('etapa', ETAPAS.map(e=>[e.id,e.nome]), candForm.status, 'setCandStatus')}</div>
        <div class="f"><label>Nota</label><div id="c-estrelas">${estrelas(candForm.nota,'setCandNota')}</div></div>
        <div class="f full"><label>Suas anotações</label><textarea id="c-obs" placeholder="Impressões, o que perguntar na entrevista, data combinada…">${esc(c.obs)}</textarea></div>
      </div>
      ${SECOES.map((s,i)=>{
        const linhas = s.campos.filter(f=>!pular.includes(f.k)).map(f=>{ const v = valorResp(c,f); return v ? `<div class="resp"><div class="q">${esc(f.t)}</div>${v}</div>` : ''; }).join('');
        return linhas ? `<div class="respsec"><div class="rt"><span>${i+1}</span>${esc(s.t)}</div>${linhas}</div>` : '';
      }).join('')}
    </div>
    <div class="mfoot"><button class="btn ghost" style="margin-right:auto" onclick="excluir('candidatos','${c.id}')">${IC.del}Excluir</button><button class="btn ghost" onclick="fechar()">Fechar</button><button class="btn" onclick="salvarCand('${c.id}')">Salvar</button></div>`);
  document.getElementById('modal').classList.add('largo');
}
async function salvarCand(id){
  const c = DB.candidatos.find(x=>x.id===id); if(!c) return;
  if(await salvar('candidatos', {...c, status:candForm.status, nota:candForm.nota||null, obs:val('c-obs')||null})){ fechar(); render(); aviso('Candidata atualizada.'); }
}

/* ---------- link público ---------- */
function abrirLinkForm(){
  const url = linkForm();
  const msg = `Oi! Que bom que você tem interesse no estágio em Nutrição da Sensium Clinic. Para participar da seleção, é só preencher este formulário (leva uns 15 minutos, não precisa de currículo): ${url}`;
  abrir(`${hdr('Link do formulário','Quem preencher cai direto aqui no Banco de talentos.')}
    <div class="mbody">
      <div class="linkbox"><input readonly value="${esc(url)}" onclick="this.select()"><button class="btn sm" onclick="copiar('${esc(url)}')">${IC.copy}Copiar</button></div>
      <div class="f full" style="margin-top:16px"><label>Mensagem pronta para mandar</label><textarea id="lf-msg" rows="4">${esc(msg)}</textarea></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
        <button class="btn sm ghost" onclick="copiar(document.getElementById('lf-msg').value)">${IC.copy}Copiar mensagem</button>
        <a class="btn sm ghost" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Mandar no WhatsApp</a>
        <a class="btn sm ghost" href="${esc(url)}" target="_blank" rel="noopener">Abrir formulário</a>
      </div>
    </div>
    <div class="mfoot"><button class="btn" onclick="fechar()">Pronto</button></div>`);
}

/* ---------- kanban das etapas ---------- */
const IC_ZAP = `<svg viewBox="0 0 24 24"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 18.8z"/></svg>`;
const IC_CV = `<svg viewBox="0 0 24 24"><path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14"/></svg>`;
function renderKanbanTal(lista){
  const host = document.getElementById('talKanban');
  if(!DB.candidatos.length){ host.innerHTML = `<div class="panel glass">${vazio('Nenhuma candidatura ainda','Mande o link do formulário para as candidatas.')}</div>`; return; }
  host.innerHTML = ETAPAS.map(e=>{
    const col = lista.filter(c=>(c.status||'novo')===e.id);
    return `<section class="kcol glass" data-etapa="${e.id}" ondragover="event.preventDefault();this.classList.add('alvo')" ondragleave="if(!this.contains(event.relatedTarget))this.classList.remove('alvo')" ondrop="soltarCand(event,'${e.id}')">
      <header><span class="chip ${e.cls}">${e.nome}</span><em>${col.length}</em></header>
      <div class="kcol-corpo">${col.map(kcardTal).join('') || '<p class="kvazio">Arraste uma candidata para cá</p>'}</div>
    </section>`;
  }).join('');
}
function kcardTal(c){
  const wa = waLink(c.telefone);
  return `<div class="kcard" draggable="true" ondragstart="event.dataTransfer.setData('text/plain','${c.id}');event.dataTransfer.effectAllowed='move';this.classList.add('indo')" ondragend="this.classList.remove('indo')" onclick="if(!event.target.closest('a,button,select'))openCand('${c.id}')">
    <div class="ktop"><div class="avatar">${esc(iniciais(c.nome))}</div>
      <div style="min-width:0;flex:1"><div class="nm">${esc(c.nome)}</div><div class="sub-line">${[c.instituicao, c.semestre].filter(Boolean).map(esc).join(' · ')}</div></div></div>
    <div class="dias">${SECOES[2].campos[0].ops.map(d=>`<i class="${arr(c.dias).includes(d)?'on':''}" title="${d}">${DIA3(d)[0].toUpperCase()}</i>`).join('')}</div>
    <div class="kacts">${estrelas(c.nota)}<span style="flex:1"></span>
      ${wa?`<a class="btn xs ghost ico" href="${wa}" target="_blank" rel="noopener" title="WhatsApp" aria-label="WhatsApp">${IC_ZAP}</a>`:''}
      <button class="btn xs ghost ico" onclick="baixarCurriculo('${c.id}')" title="Baixar currículo em PDF" aria-label="Baixar currículo em PDF">${IC_CV}</button></div>
    <select class="kmover" onchange="moverCand('${c.id}',this.value)" aria-label="Mover para outra etapa">${ETAPAS.map(e=>`<option value="${e.id}" ${(c.status||'novo')===e.id?'selected':''}>${e.nome}</option>`).join('')}</select>
  </div>`;
}
function soltarCand(ev, etapa){
  ev.preventDefault(); ev.currentTarget.classList.remove('alvo');
  const id = ev.dataTransfer.getData('text/plain'); if(id) moverCand(id, etapa);
}
async function moverCand(id, etapa){
  const c = DB.candidatos.find(x=>x.id===id); if(!c || (c.status||'novo')===etapa) return;
  const corpos = [...document.querySelectorAll('#talKanban .kcol-corpo')].map(el=>el.scrollTop);
  if(await salvar('candidatos', {...c, status:etapa})){
    renderTalentos();
    document.querySelectorAll('#talKanban .kcol-corpo').forEach((el,i)=>{ el.scrollTop = corpos[i]||0; });
    aviso(`${(c.nome||'Candidata').split(' ')[0]} foi para "${statusCand({status:etapa}).nome}".`);
  }
}

/* ---------- currículo em PDF ---------- */
function baixarCurriculo(id){
  const c = DB.candidatos.find(x=>x.id===id); if(!c) return;
  const R = c.respostas || {}, s = statusCand(c);
  const v = (k, col) => col ? c[k] : R[k];
  const lista = (k, col) => [...arr(v(k,col)), ...(R[k+'_outro']?[R[k+'_outro']]:[])];
  const bloco = (titulo, itens) => { const corpo = itens.filter(Boolean).join(''); return corpo ? `<section><h2>${titulo}</h2>${corpo}</section>` : ''; };
  const campo = (rot, txt) => txt ? `<div class="campo"><div class="rot">${esc(rot)}</div><div class="txt">${esc(txt)}</div></div>` : '';
  const tags = (rot, xs) => xs.length ? `<div class="campo"><div class="rot">${esc(rot)}</div><div class="tags">${xs.map(x=>`<span>${esc(x)}</span>`).join('')}</div></div>` : '';
  const diasOps = SECOES[2].campos[0].ops;
  const nome = c.nome || 'Candidata';
  const quando = c.criado ? dBR(c.criado.slice(0,10)) : '';
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Currículo - ${esc(nome)}</title>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
@page{size:A4;margin:14mm 14mm 16mm}
*{box-sizing:border-box;margin:0;padding:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:'Montserrat',sans-serif;color:#2B2013;font-size:10.5pt;line-height:1.5}
.cab{display:flex;gap:18px;align-items:stretch;margin-bottom:18px}
.cab .id{flex:1;background:#F6F0E8;border-radius:22px;padding:20px 22px}
.cab .vaga{font-size:9pt;font-weight:700;color:#8E3B26;margin-bottom:4px}
.cab h1{font-size:22pt;font-weight:800;letter-spacing:-.02em;line-height:1.1}
.cab .forma{font-size:10pt;color:#6A5842;margin-top:6px}
.cab .contato{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
.cab .contato span{font-size:8.8pt;background:#fff;border:1px dashed rgba(90,60,30,.25);border-radius:99px;padding:4px 11px}
.cab .logo{width:150px;border-radius:22px;background:#3A1408 url('${location.origin}/img/sensium-logo.jpg') center/cover no-repeat}
.resumo{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:18px}
.resumo div{border:1px dashed rgba(90,60,30,.25);border-radius:16px;padding:9px 12px}
.resumo small{display:block;font-size:7.8pt;color:#9B8970;font-weight:600}
.resumo b{font-size:10pt;font-weight:700}
section{margin-bottom:14px;break-inside:auto}
h2{font-size:11.5pt;font-weight:800;color:#8E3B26;margin-bottom:6px;padding:6px 12px;background:#F6F0E8;border-radius:12px;break-after:avoid}
.campo{padding:6px 4px 8px;break-inside:avoid}
.campo + .campo{border-top:1px dashed rgba(90,60,30,.18)}
.rot{font-size:8.5pt;font-weight:700;color:#9B8970;margin-bottom:2px}
.txt{white-space:pre-wrap}
.tags{display:flex;flex-wrap:wrap;gap:5px;margin-top:2px}
.tags span{font-size:8.8pt;background:#F6F0E8;border-radius:99px;padding:3px 10px}
.dias{display:flex;gap:5px;margin-top:3px}
.dias i{font-style:normal;font-size:8.5pt;font-weight:700;padding:4px 9px;border-radius:9px;background:#F1EBE3;color:#B3A38D}
.dias i.on{background:#7E5235;color:#fff}
.aval{border:1.5px dashed #B5563A;border-radius:18px;padding:12px 14px;margin-top:6px;break-inside:avoid}
.aval .linha{display:flex;gap:18px;flex-wrap:wrap;font-size:9.5pt;margin-bottom:4px}
.rodape{margin-top:16px;font-size:8pt;color:#9B8970;text-align:center}
</style></head><body>
<div class="cab"><div class="id"><div class="vaga">${esc(c.vaga||VAGA_PADRAO)}</div><h1>${esc(nome)}</h1>
  <div class="forma">${[c.instituicao, c.semestre, c.conclusao?'conclusão '+c.conclusao:''].filter(Boolean).map(esc).join(' · ')}</div>
  <div class="contato">${[c.email, c.telefone, c.endereco].filter(Boolean).map(x=>`<span>${esc(x)}</span>`).join('')}</div></div>
  <div class="logo"></div></div>
<div class="resumo">
  <div><small>Aulas</small><b>${esc(c.aulas||'—')}</b></div>
  <div><small>Pode começar</small><b>${esc(c.inicio||'—')}</b></div>
  <div><small>Notebook próprio</small><b>${esc(c.notebook||'—')}</b></div>
  <div><small>Candidatura</small><b>${esc(quando||'—')}</b></div>
</div>
${bloco('Disponibilidade', [
  `<div class="campo"><div class="rot">Dias</div><div class="dias">${diasOps.map(d=>`<i class="${arr(c.dias).includes(d)?'on':''}">${esc(d.replace('-feira',''))}</i>`).join('')}</div></div>`,
  tags('Turnos', arr(c.turnos)), campo('Horários', R.horarios), campo('Mudanças previstas', R.mudancas), campo('Deslocamento até a clínica', R.deslocamento)])}
${bloco('Formação acadêmica', [campo('Formação', R.formacao), campo('Áreas de interesse', R.areas_interesse)])}
${bloco('Experiências acadêmicas', [campo('Experiências', R.exp_academicas), campo('Cursos e eventos', R.cursos), campo('Produções e reconhecimentos', R.producoes)])}
${bloco('Experiências profissionais', [campo('Estágios e trabalhos', R.exp_prof), campo('Responsabilidade e resultado', R.responsabilidade), campo('Contato com clínica', R.contato_clinica), campo('Outras experiências', R.exp_adicional)])}
${bloco('Habilidades e ferramentas', [tags('Habilidades técnicas', lista('habilidades',true)), tags('Ferramentas digitais', lista('ferramentas',true))])}
${bloco('Objetivos e motivação', [campo('Objetivos profissionais', R.objetivos), campo('Por que a Sēnsium Clinic', R.porque)])}
<div class="aval"><div class="rot" style="margin-bottom:6px">Avaliação interna da Sēnsium</div>
  <div class="linha"><span>Etapa: <b>${esc(s.nome)}</b></span><span>Nota: <b>${c.nota ? '★'.repeat(+c.nota)+'☆'.repeat(5-(+c.nota)) : 'sem nota'}</b></span></div>
  ${c.obs ? `<div class="txt">${esc(c.obs)}</div>` : ''}</div>
<div class="rodape">Sēnsium Clinic · processo seletivo · gerado em ${new Date().toLocaleDateString('pt-BR')}</div>
</body></html>`;
  let f = document.getElementById('cvFrame');
  if(f) f.remove();
  f = document.createElement('iframe'); f.id = 'cvFrame';
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
  document.body.appendChild(f);
  const d = f.contentDocument; d.open(); d.write(html); d.close();
  const tituloAntes = document.title;
  const imprimir = async () => {
    try{ await f.contentDocument.fonts.ready; }catch(e){}
    await new Promise(r=>setTimeout(r,250));
    document.title = `Currículo - ${nome}`;
    f.contentWindow.focus(); f.contentWindow.print();
    setTimeout(()=>{ document.title = tituloAntes; }, 1500);
  };
  aviso('Gerando o currículo… escolha "Salvar como PDF".');
  if(f.contentDocument.readyState==='complete') setTimeout(imprimir, 400); else f.onload = imprimir;
}
