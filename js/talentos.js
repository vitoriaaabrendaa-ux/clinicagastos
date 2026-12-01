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
    if(talEtapa!=='todas' && (c.status||'novo')!==talEtapa) return false;
    if(talDias.some(d=>!arr(c.dias).includes(d))) return false;
    if(talTurnos.some(t=>!arr(c.turnos).includes(t))) return false;
    if(q && !norm([c.nome,c.email,c.telefone,c.instituicao,c.semestre,c.obs,c.vaga,...arr(c.habilidades),...arr(c.ferramentas),...Object.values(c.respostas||{})].join(' ')).includes(q)) return false;
    return true;
  }).sort((a,b)=>{
    const ordem = x => ETAPAS.findIndex(e=>e.id===(x.status||'novo'));
    return ordem(a)-ordem(b) || (+b.nota||0)-(+a.nota||0) || (b.criado||'').localeCompare(a.criado||'');
  });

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
        ${wa?`<a class="btn xs ghost" href="${wa}" target="_blank" rel="noopener">WhatsApp</a>`:''}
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
