/* =========================================================
   profissionais.js — Banco de talentos · Profissionais parceiros
   (respostas do formulário público /profissionais)
   ========================================================= */
const ETAPAS_PROF = [
  {id:'novo',      nome:'Novo',              cls:'warn'},
  {id:'conversa',  nome:'Em conversa',       cls:'info'},
  {id:'reuniao',   nome:'Visita / reunião',  cls:'rec'},
  {id:'parceiro',  nome:'Parceiro fechado',  cls:'ok'},
  {id:'banco',     nome:'Guardar no banco',  cls:'cat'},
  {id:'descartado',nome:'Não seguiu',        cls:'bad'}
];
const statusProf = p => ETAPAS_PROF.find(e=>e.id===(p.status||'novo')) || ETAPAS_PROF[0];
const linkFormProf = () => 'https://controledeclinica.vercel.app/profissionais';
const DIAS_PROF = SECOES_PROF[2].campos[2].ops, TURNOS_PROF = SECOES_PROF[2].campos[1].ops;
const profissaoTxt = p => (p.profissao==='Outro' && (p.respostas||{}).profissao_outro) ? p.respostas.profissao_outro : (p.profissao||'Profissional');
const instaLink = i => { const u = String(i||'').trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i,'').replace(/^@/,'').replace(/\/.*$/,''); return u ? `https://instagram.com/${u}` : ''; };
const instaTxt = i => { const u = String(i||'').trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i,'').replace(/^@/,'').replace(/\/.*$/,''); return u ? '@'+u : ''; };

let pfEtapa = 'todas', pfProf = 'todas', pfDias = [], pfTurnos = [];
let pfModo = 'cards'; try{ pfModo = localStorage.getItem('sensi-pf-modo') || 'cards'; }catch(e){}
function setPfModo(m){ pfModo = m; try{ localStorage.setItem('sensi-pf-modo', m); }catch(e){} renderProfis(); }
function setPfEtapa(id){ pfEtapa = id; renderProfis(); }
function setPfProf(v){ pfProf = v; renderProfis(); }
function togPf(lista, v){ const a = lista==='d' ? pfDias : pfTurnos; const i = a.indexOf(v); i>=0 ? a.splice(i,1) : a.push(v); renderProfis(); }

function renderProfis(){
  const P = DB.profissionais;
  const q = norm(document.getElementById('pfBusca')?.value || '');
  const cont = id => P.filter(p=>(p.status||'novo')===id).length;
  document.getElementById('kpiPf').innerHTML =
    kpi('', IC2.ata, 'Interessados', P.length, 'recebidos pelo formulário') +
    kpi('warn', IC.sino, 'Novos', cont('novo'), 'ainda não lidos') +
    kpi('info', IC.cal, 'Em conversa', cont('conversa')+cont('reuniao'), cont('reuniao') ? `${cont('reuniao')} com visita ou reunião` : 'chame pelo WhatsApp') +
    kpi('ok', IC.check, 'Parceiros fechados', cont('parceiro'), `${cont('banco')} guardado${cont('banco')===1?'':'s'} no banco`);

  const kanban = pfModo==='kanban';
  document.querySelectorAll('#pfModoSeg button').forEach(b=>b.classList.toggle('on', b.dataset.m===pfModo));
  document.getElementById('pfEtapas').style.display = kanban ? 'none' : '';
  document.getElementById('pfCards').style.display = kanban ? 'none' : '';
  document.getElementById('pfKanban').style.display = kanban ? '' : 'none';
  document.getElementById('pfEtapas').innerHTML = [{id:'todas',nome:'Todos'}, ...ETAPAS_PROF].map(e=>{
    const n = e.id==='todas' ? P.length : cont(e.id);
    return `<button class="chipbtn ${pfEtapa===e.id?'on':''}" onclick="setPfEtapa('${e.id}')">${e.nome} <span class="n">${n}</span></button>`;
  }).join('');

  const profs = PROF_OPS.filter(o=>P.some(p=>p.profissao===o));
  document.getElementById('pfFiltros').innerHTML =
    (profs.length>1 ? `<span class="dica" style="align-self:center;margin-right:2px">Profissão</span>`
      + [['todas','todas'], ...profs.map(o=>[o, o.replace(' ou educador(a) físico(a)','').replace(/\(a\)/g,'').toLowerCase()])].map(([v,t])=>`<button class="chipbtn sm ${pfProf===v?'on':''}" onclick="setPfProf('${esc(v)}')">${esc(t)}</button>`).join('')
      + `<span style="width:12px"></span>` : '')
    + `<span class="dica" style="align-self:center;margin-right:2px">Quer atender</span>`
    + DIAS_PROF.map(d=>`<button class="chipbtn sm ${pfDias.includes(d)?'on':''}" onclick="togPf('d','${d}')">${DIA3(d)}</button>`).join('')
    + `<span style="width:8px"></span>`
    + TURNOS_PROF.map(t=>`<button class="chipbtn sm ${pfTurnos.includes(t)?'on':''}" onclick="togPf('t','${t}')">${t.toLowerCase()}</button>`).join('')
    + ((pfDias.length||pfTurnos.length||pfProf!=='todas') ? `<button class="btn xs ghost" style="align-self:center" onclick="pfDias=[];pfTurnos=[];pfProf='todas';renderProfis()">limpar</button>` : '');

  const lista = P.filter(p=>{
    if(!kanban && pfEtapa!=='todas' && (p.status||'novo')!==pfEtapa) return false;
    if(pfProf!=='todas' && p.profissao!==pfProf) return false;
    if(pfDias.some(d=>!arr(p.dias).includes(d))) return false;
    if(pfTurnos.some(t=>!arr(p.turnos).includes(t))) return false;
    if(q && !norm([p.nome,p.email,p.telefone,p.instagram,profissaoTxt(p),p.especialidade,p.registro,p.local_atual,p.obs].join(' ')).includes(q)) return false;
    return true;
  }).sort((a,b)=>{
    const ordem = x => ETAPAS_PROF.findIndex(e=>e.id===(x.status||'novo'));
    return ordem(a)-ordem(b) || (+b.nota||0)-(+a.nota||0) || (b.criado||'').localeCompare(a.criado||'');
  });

  if(kanban) return renderKanbanPf(lista);
  const host = document.getElementById('pfCards');
  if(!P.length){
    host.innerHTML = `<div class="panel glass" style="grid-column:1/-1">${vazio('Nenhum profissional ainda', `Mande o link do formulário para médicos, fisios, psicólogos, personais e nutris. Cada resposta aparece aqui na hora.<div style="margin-top:14px"><button class="btn" onclick="abrirLinkFormProf()">Pegar o link</button></div>`)}</div>`;
    return;
  }
  if(!lista.length){ host.innerHTML = `<div class="panel glass" style="grid-column:1/-1">${vazio('Ninguém com esse filtro','Tente tirar alguma profissão, dia, turno ou etapa.')}</div>`; return; }
  host.innerHTML = lista.map(p=>{
    const s = statusProf(p), wa = waLink(p.telefone), ig = instaLink(p.instagram);
    const quando = p.criado ? dBR(p.criado.slice(0,10)) : '';
    return `<div class="fcard glass talcard" onclick="if(!event.target.closest('a,button'))openProf('${p.id}')">
      <div class="top">
        <div class="avatar">${esc(iniciais(p.nome))}</div>
        <div style="flex:1;min-width:0">
          <div class="freq">${esc(profissaoTxt(p))}</div>
          <div class="nm">${esc(p.nome)}</div>
          <div class="sub-line">${[p.especialidade, p.registro].filter(Boolean).map(esc).join(' · ')}</div>
        </div>
        <span class="chip ${s.cls}">${s.nome}</span>
      </div>
      <div class="disp">
        <div class="dias">${DIAS_PROF.map(d=>`<i class="${arr(p.dias).includes(d)?'on':''}" title="${d}">${DIA3(d)[0].toUpperCase()}</i>`).join('')}</div>
        <div class="sub-line">${arr(p.turnos).map(t=>t.toLowerCase()).join(', ') || 'sem turno'}${p.modalidade?` · ${esc(p.modalidade.toLowerCase())}`:''}</div>
      </div>
      <div class="meta">${p.pacientes_semana?`Atende <b>${esc(p.pacientes_semana)}</b> por semana<br>`:''}${p.local_atual?`Hoje: ${esc(String(p.local_atual).slice(0,70))}${String(p.local_atual).length>70?'…':''}`:''}${quando?` · recebido em ${quando}`:''}</div>
      <div class="acts">
        ${estrelas(p.nota)}
        <span class="spacer" style="flex:1"></span>
        ${ig?`<a class="btn xs ghost" href="${ig}" target="_blank" rel="noopener" title="Instagram">${esc(instaTxt(p.instagram))}</a>`:''}
        ${wa?`<a class="btn xs ghost ico" href="${wa}" target="_blank" rel="noopener" title="WhatsApp" aria-label="WhatsApp">${IC_ZAP}</a>`:''}
        <button class="btn xs" onclick="openProf('${p.id}')">Ver ficha</button>
      </div>
    </div>`;
  }).join('');
}

/* ---------- ficha ---------- */
let profForm = {status:'novo', nota:0};
function setProfStatus(v){ profForm.status = v; marcaSeg('etapapf', v); }
function setProfNota(n){ profForm.nota = profForm.nota===n ? 0 : n; document.getElementById('pf-estrelas').innerHTML = estrelas(profForm.nota, 'setProfNota'); }
function openProf(id){
  const p = DB.profissionais.find(x=>x.id===id); if(!p) return;
  profForm = {status: p.status||'novo', nota: +p.nota||0};
  const wa = waLink(p.telefone), ig = instaLink(p.instagram);
  const linhas = SECOES_PROF.map((s,i)=>{
    const ls = s.campos.filter(f=>f.k!=='nome').map(f=>{
      let v = f.k==='profissao' ? profissaoTxt(p) : p[f.k];
      if(f.tipo==='check'){ const xs = arr(v); return xs.length ? `<div class="resp"><div class="q">${esc(f.t)}</div><div class="tags">${xs.map(x=>`<span class="chip cat">${esc(x)}</span>`).join('')}</div></div>` : ''; }
      return v ? `<div class="resp"><div class="q">${esc(f.t)}</div><div class="txt">${esc(v)}</div></div>` : '';
    }).join('');
    return ls ? `<div class="respsec"><div class="rt"><span>${i+1}</span>${esc(s.t)}</div>${ls}</div>` : '';
  }).join('');
  abrir(`${hdr(esc(p.nome), `${esc(profissaoTxt(p))}${p.criado?' · recebido em '+dBR(p.criado.slice(0,10)):''}`)}
    <div class="mbody">
      <div class="contatos">
        ${wa?`<a class="btn sm" href="${wa}" target="_blank" rel="noopener">WhatsApp ${esc(p.telefone)}</a>`:''}
        ${ig?`<a class="btn sm ghost" href="${ig}" target="_blank" rel="noopener">${esc(instaTxt(p.instagram))}</a>`:''}
        ${p.email?`<a class="btn sm ghost" href="mailto:${esc(p.email)}">${esc(p.email)}</a>`:''}
      </div>
      <div class="avaliar">
        <div class="f full"><label>Etapa</label>${seg2('etapapf', ETAPAS_PROF.map(e=>[e.id,e.nome]), profForm.status, 'setProfStatus')}</div>
        <div class="f"><label>Nota</label><div id="pf-estrelas">${estrelas(profForm.nota,'setProfNota')}</div></div>
        <div class="f full"><label>Suas anotações</label><textarea id="pf-obs" placeholder="Valor combinado, turnos oferecidos, data da visita…">${esc(p.obs)}</textarea></div>
      </div>
      ${linhas}
    </div>
    <div class="mfoot"><button class="btn ghost" style="margin-right:auto" onclick="excluir('profissionais','${p.id}')">${IC.del}Excluir</button><button class="btn ghost" onclick="fechar()">Fechar</button><button class="btn" onclick="salvarProf('${p.id}')">Salvar</button></div>`);
  document.getElementById('modal').classList.add('largo');
}
async function salvarProf(id){
  const p = DB.profissionais.find(x=>x.id===id); if(!p) return;
  if(await salvar('profissionais', {...p, status:profForm.status, nota:profForm.nota||null, obs:val('pf-obs')||null})){ fechar(); render(); aviso('Profissional atualizado.'); }
}

/* ---------- link público ---------- */
function abrirLinkFormProf(){
  const url = linkFormProf();
  const msg = `Oi! A Sensium Clinic está abrindo espaço para profissionais de saúde atenderem na nossa estrutura no Rio Mar Trade Center. Se tiver interesse, é só preencher este formulário rapidinho (uns 3 minutos) que a gente entra em contato: ${url}`;
  abrir(`${hdr('Link do formulário de profissionais','Quem preencher cai direto aqui, na aba Profissionais.')}
    <div class="mbody">
      <div class="linkbox"><input readonly value="${esc(url)}" onclick="this.select()"><button class="btn sm" onclick="copiar('${esc(url)}')">${IC.copy}Copiar</button></div>
      <div class="f full" style="margin-top:16px"><label>Mensagem pronta para mandar</label><textarea id="lfp-msg" rows="4">${esc(msg)}</textarea></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
        <button class="btn sm ghost" onclick="copiar(document.getElementById('lfp-msg').value)">${IC.copy}Copiar mensagem</button>
        <a class="btn sm ghost" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Mandar no WhatsApp</a>
        <a class="btn sm ghost" href="${esc(url)}" target="_blank" rel="noopener">Abrir formulário</a>
      </div>
    </div>
    <div class="mfoot"><button class="btn" onclick="fechar()">Pronto</button></div>`);
}

/* ---------- kanban ---------- */
function renderKanbanPf(lista){
  const host = document.getElementById('pfKanban');
  if(!DB.profissionais.length){ host.innerHTML = `<div class="panel glass">${vazio('Nenhum profissional ainda','Mande o link do formulário.')}</div>`; return; }
  host.innerHTML = ETAPAS_PROF.map(e=>{
    const col = lista.filter(p=>(p.status||'novo')===e.id);
    return `<section class="kcol glass" ondragover="event.preventDefault();this.classList.add('alvo')" ondragleave="if(!this.contains(event.relatedTarget))this.classList.remove('alvo')" ondrop="soltarProf(event,'${e.id}')">
      <header><span class="chip ${e.cls}">${e.nome}</span><em>${col.length}</em></header>
      <div class="kcol-corpo">${col.map(kcardPf).join('') || '<p class="kvazio">Arraste um profissional para cá</p>'}</div>
    </section>`;
  }).join('');
}
function kcardPf(p){
  const wa = waLink(p.telefone);
  return `<div class="kcard" draggable="true" ondragstart="event.dataTransfer.setData('text/plain','${p.id}');event.dataTransfer.effectAllowed='move';this.classList.add('indo')" ondragend="this.classList.remove('indo')" onclick="if(!event.target.closest('a,button,select'))openProf('${p.id}')">
    <div class="ktop"><div class="avatar">${esc(iniciais(p.nome))}</div>
      <div style="min-width:0;flex:1"><div class="nm">${esc(p.nome)}</div><div class="sub-line">${esc(profissaoTxt(p))}${p.especialidade?' · '+esc(p.especialidade):''}</div></div></div>
    <div class="dias">${DIAS_PROF.map(d=>`<i class="${arr(p.dias).includes(d)?'on':''}" title="${d}">${DIA3(d)[0].toUpperCase()}</i>`).join('')}</div>
    <div class="kacts">${estrelas(p.nota)}<span style="flex:1"></span>
      ${wa?`<a class="btn xs ghost ico" href="${wa}" target="_blank" rel="noopener" title="WhatsApp" aria-label="WhatsApp">${IC_ZAP}</a>`:''}</div>
    <select class="kmover" onchange="moverProf('${p.id}',this.value)" aria-label="Mover para outra etapa">${ETAPAS_PROF.map(e=>`<option value="${e.id}" ${(p.status||'novo')===e.id?'selected':''}>${e.nome}</option>`).join('')}</select>
  </div>`;
}
function soltarProf(ev, etapa){
  ev.preventDefault(); ev.currentTarget.classList.remove('alvo');
  const id = ev.dataTransfer.getData('text/plain'); if(id) moverProf(id, etapa);
}
async function moverProf(id, etapa){
  const p = DB.profissionais.find(x=>x.id===id); if(!p || (p.status||'novo')===etapa) return;
  if(await salvar('profissionais', {...p, status:etapa})){
    renderProfis();
    aviso(`${(p.nome||'Profissional').split(' ')[0]} foi para "${statusProf({status:etapa}).nome}".`);
  }
}
