let rTab='carteiras',tvDraft='',tvErr='',bvDraft='',bm=null,pk=-1,tvKey='',timer,lastRef=0,lastAcc=0,lastRoll=0,bt,wt;
const PAY_DELAY=5;let payT=0,cdI=0;
const list=t=>t.split('\n').map(x=>x.trim()).filter(Boolean);
const won=()=>paidOk().length;
const pname=p=>p.replace(/^\?\s*/,'');
const vagos=()=>S.names.filter(x=>!x).length;
const free=()=>list(S.people).filter(n=>!S.names.includes(n));
const lastOffer=()=>S.cur.offers[S.cur.offers.length-1];
const stopPay=()=>{clearTimeout(payT);clearInterval(cdI)};
const focus=id=>{const e=$(id);if(e)e.focus()};
const say=()=>{const m=bm;bm=null;return `<p id="pmsg" class="msg ${m?m.c:''}" role="alert">${m?esc(m.t):''}</p>`};

// A etapa sai sempre do estado salvo: recarregar a página retoma o leilão onde estava.
const fase=()=>S.draw&&S.draw.kit===null?'kit':!S.cur.open?'livre':S.pay?(S.pay.show?'pagar':'espera'):S.proc?'quem':'lances';
const PASSOS=[['livre','Preparar'],['lances','Lances'],['quem','Vencedor'],['pagar','Pagamento']];
function mesaHtml(){
  const c=S.cur,f=fase(),last=lastOffer(),nome=esc(pname(c.prize||'Prêmio'))+(c.test?' (teste)':'');
  const at=f==='espera'?'pagar':f==='kit'?'livre':f;
  const passos=`<ol class="passos" aria-label="Etapa da rodada">${PASSOS.map(([k,t])=>`<li ${k===at?'aria-current="step"':''}>${t}</li>`).join('')}</ol>`;
  if(f==='kit')return passos+`<h2>${esc(S.draw.name)}</h2><p>Toque no kit que a pessoa pegou.</p><div class="kits">${K.map((_,k)=>`<button data-a="pick" data-k="${k}" ${S.names[k]?`disabled title="${esc(S.names[k])}"`:''}>${k+1}</button>`).join('')}</div><button data-a="hide">Cancelar este sorteio</button>`;
  if(f==='livre'){
    const q=free(),com=S.names.filter(Boolean).length,fila=list(S.prizes);
    if(!c.prize)c.prize=fila[won()]||'';
    const prox=fila.slice(won()+1,won()+4).map(pname),b=S.banner;
    return passos+(b?`<p>Última rodada: <b>${esc(who(b.k))}</b> arrematou ${esc(b.prize)} por <b>${money(b.v)}</b>${b.test?' (teste)':''}.</p>`:'')+
    `<div class="dois"><div><h2>Sorteio dos kits</h2><p>${K.length} ${K.length===1?'kit':'kits'}, ${faixa(K.map(k=>val(k)))} <button data-a="aba" data-k="kits">Montar kits</button></p><p>${list(S.people).length?`<span class="num">${q.length}</span> na fila, ${com} com kit, ${vagos()} ${vagos()===1?'kit livre':'kits livres'}`:'Nenhum participante na lista ainda.'}</p>
    ${S.draw?`<p>${esc(S.draw.name)} ficou com o kit ${S.draw.kit+1}.</p>`:''}<div class="row">${list(S.people).length?`<button class="${q.length?'p':''}" data-a="draw1" ${q.length&&vagos()?'':'disabled'}>Sortear próximo nome</button>`:'<button class="p" data-a="aba" data-k="listas">Escrever a lista</button>'}${S.draw?'<button data-a="hide">Tirar sorteio da TV</button>':''}</div></div>
    <div><h2>Prêmio ${won()+1}</h2><div class="row"><label style="flex:1 1 180px">Nome do prêmio<input id="prize" autocomplete="off" value="${esc(c.prize)}"></label><label>Tipo<select id="test"><option value="">Oficial</option><option value="1" ${c.test?'selected':''}>Teste, não dá baixa</option></select></label></div>
    <button class="g" data-a="open">Abrir leilão na TV</button>${prox.length?`<p class="mu">Depois: ${prox.map(esc).join(', ')}</p>`:''}</div></div>${say()}`;
  }
  if(f==='lances')return passos+`<h2>${nome}</h2><div class="num preco ${last?'':'nada'}">${last?money(last):'Sem lances'}</div>
    <p class="hist mu">${c.offers.length>1?'Antes: '+c.offers.slice(0,-1).reverse().map(money).join(', '):''}</p>
    <div class="lance"><label>Valor proposto<input id="bv" inputmode="numeric" autocomplete="off" placeholder="R$" value="${esc(bvDraft)}"></label><button class="p" data-a="btv">Mostrar na TV</button><button class="g" data-a="barr" ${last?'':'disabled'}>Arrematar</button></div>
    <div class="sobe"><span>Subir e mostrar:</span>${[5,10,20,50,100].map(x=>`<button data-a="sobe" data-k="${x}" ${last?'':'disabled'}>+${x}</button>`).join('')}</div>${say()}
    <div class="row"><button data-a="bundo" ${last?'':'disabled'}>Apagar último valor</button><button data-a="cancel">Cancelar rodada</button></div>
    <div class="rol">${c.rollId?`<div class="pcwheel">${wheelSvg(c.roll,c.rollId,(Date.now()-c.rollId)/1000)}</div><b>Roleta: ${rname(c.roll)}</b>`:c.offers.length?'':'<button data-a="bspin">Girar roleta</button><span class="mu">Opcional, só antes do primeiro valor.</span>'}</div>`;
  if(f==='quem'){
    const g=S.names.flatMap((x,i)=>x?[i]:[]);
    return passos+`<h2>Quem deu o lance de ${money(last)}?</h2>${g.length?'':'<p><b>Nenhum kit foi sorteado ainda.</b> Volte e faça o sorteio na aba Participantes.</p>'}
    <fieldset class="gente" aria-label="Participante">${g.map(i=>`<label><input type="radio" name="quem" id="q${i}" value="${i}" ${i===pk?'checked':''}><b>${esc(S.names[i])}</b><span>Kit ${i+1}, ${money(val(wallet(i),c.roll))}</span></label>`).join('')}</fieldset>${say()}
    <div class="row"><button class="g" data-a="bval" ${g.length?'':'disabled'}>Validar lance</button><button data-a="bback">Voltar aos lances</button></div>`;
  }
  const p=S.pay,n=p.list.length;
  if(f==='espera')return passos+`<h2>Lance válido</h2><p>${esc(who(p.k))} consegue pagar ${money(p.v)}.</p><p>As combinações de pagamento aparecem aqui e na TV em</p><div class="num preco"><span id="cd">${PAY_DELAY}</span> s</div><button data-a="gowho">Trocar participante</button>`;
  return passos+`<h2>${esc(who(p.k))} paga ${money(p.v)}</h2><p>${p.more?'Há muitas combinações. Estas são as '+n+' com menos notas':n===1?'Só há 1 combinação possível':n+' combinações possíveis'}${c.roll>=0?' (roleta: '+rname(c.roll)+')':''}. Clique na escolhida ou digite o número.${c.test?' Rodada de teste: nada é descontado.':''}</p>
    <div class="row"><label>Número<input id="pn" inputmode="numeric" autocomplete="off"></label><button class="g" id="pok" data-a="pok" ${p.sel>=0?'':'disabled'}>Confirmar arremate</button><button data-a="gowho">Trocar participante</button></div>${say()}
    <div class="combos">${p.list.map((x,i)=>`<button class="cbtn${p.sel===i?' sel':''}" data-a="combo" data-k="${i}"><b>${i+1}</b><span>${ctext(x)}</span><small>${cnt(x)} nota${cnt(x)>1?'s':''}</small></button>`).join('')}</div>`;
}

// Resumo do que a TV mostra, na mesma ordem de prioridade da função tv().
function tela(){
  const o=S.tv,c=S.cur,d=S.draw,b=S.banner,last=lastOffer(),t=(cl,a,m,z)=>`<div class="tela ${cl}"><span>${a}</span><b>${m}</b><span>${z||''}</span></div>`;
  if(o)return o.mode==='msg'?t('lg','',esc(o.text)):o.mode==='vaca'?t('','','Mão de Vaca',o.names.length===1?'1 pessoa':o.names.length+' pessoas'):o.mode==='rules'?t('','','Regras','texto completo na TV'):t('','','Leilão de Natal','Já vai começar');
  if(S.proc)return t('proc','','Processando…','Lance de '+money(S.proc.v));
  if(S.pay)return S.pay.show?t('lg',esc(who(S.pay.k)),'Combinações possíveis: '+S.pay.list.length,money(S.pay.v)):t('lg','','Lance válido!');
  if(d)return t('lg','Vai até a mesa:',esc(d.name),d.kit===null?'Escolha o seu kit!':'Kit '+(d.kit+1));
  if(b)return t('lg',esc(b.prize),esc(S.names[b.k]||'Kit '+(b.k+1)),'Arrematou por '+money(b.v));
  if(c.open)return t(last?'':'lg',esc(c.prize.startsWith('?')?'Caixa misteriosa':c.prize||'Prêmio'),last?money(last):'Façam seus lances',c.rollId?'com roleta':'');
  return t('','','Leilão de Natal','Já vai começar');
}
function ladoHtml(){
  return `<h3>Na TV agora</h3>${tela()}<div><form id="fmsg"><label>Mensagem<input id="tvtxt" maxlength="200" autocomplete="off" placeholder="Intervalo de 5 minutos" value="${esc(tvDraft)}"></label><button class="p">Projetar</button></form>${tvErr?`<p role="alert"><b>${esc(tvErr)}</b></p>`:''}
  <div class="row"><button data-a="tvwait">Tela de espera</button><button data-a="tvrules">Regras</button><button data-a="tvvaca">Mão de Vaca</button>${S.tv?'<button class="p" data-a="tvback">Tirar da TV</button>':''}</div></div>`;
}

const ABAS=[['kits','Kits'],['carteiras','Carteiras'],['listas','Participantes e prêmios'],['auditoria','Auditoria'],['regras','Regras']];
function carteiras(){
  let tot=Array(D.length).fill(0),out=0;
  const rows=K.map((_,k)=>{const w=wallet(k);w.forEach((q,i)=>tot[i]+=q);
    return`<tr><td>${k+1}</td><td class="l"><input id="nome${k}" data-name="${k}" value="${esc(S.names[k])}" placeholder="Sem dono" aria-label="Nome do kit ${k+1}"></td>${w.map(q=>`<td class="${q?'':'z'}">${q}</td>`).join('')}<td class="s">${money(val(w))}</td></tr>`}).join('');
  paidOk().forEach(e=>out+=e.paid.reduce((a,b)=>a+b));
  const left=tot.reduce((a,b)=>a+b),deve=sum(K.map(sum)),ok=left+out===deve;
  return`<p>${left} notas nas carteiras + ${out} retiradas = ${left+out}. <span class="${ok?'good':'bad'}">${ok?'Confere.':'NÃO confere: deveriam ser '+deve+'.'}</span></p>
  <div class="scroll"><table><tr><th>Kit</th><th class="l">Nome</th>${D.map(d=>`<th>R$ ${d}</th>`).join('')}<th>Saldo</th></tr>${rows}<tr><th></th><th class="l">Total</th>${tot.map(q=>`<th>${q}</th>`).join('')}<th></th></tr></table></div>`;
}
function listas(){
  const q=free().length;
  return`<div class="dois"><label>Participantes: nomes diferentes, um por linha<textarea id="people" data-list="people" rows="12">${esc(S.people)}</textarea></label><label>Prêmios na ordem: ? no início = surpresa<textarea id="prizes" data-list="prizes" rows="12">${esc(S.prizes)}</textarea></label></div>
  <div class="row"><button class="p" data-a="draw1" ${q&&vagos()&&['livre','lances'].includes(fase())?'':'disabled'}>Sortear próximo nome</button><button data-a="reset">Zerar sorteio e leilão</button><span class="mu">${q} na fila</span></div>`;
}
function auditoria(){
  return`${dl&&S.log.length?'<button class="p" data-a="csv">Baixar CSV</button>':''}${S.log.length?'':'<p class="mu">As rodadas encerradas aparecem aqui.</p>'}
  ${[...S.log].reverse().map(e=>`<article class="reg ${e.status==='ok'?'':'x'}"><span class="num">${e.n}</span><div><b>${esc(pname(e.prize))}</b>${e.test?' (teste)':''}<p>${e.kit===null?'Rodada cancelada':esc(who(e.kit))+' pagou '+notes(e.paid)}</p>
  <p class="mu">${esc(e.at)}, ${rname(e.roll)}. ${e.offers&&e.offers.length?'Valores na TV: '+e.offers.map(money).join(', '):'Sem valores mostrados'}</p>
  ${e.status==='estornado'?'<p class="bad">Estornado: '+esc(e.note)+'</p>':e.status==='ok'&&!e.test?`<div class="row"><input id="why${e.n}" aria-label="Motivo do estorno" placeholder="Motivo do estorno"><button data-a="void" data-k="${e.n}">Estornar</button></div>`:''}</div><span class="num v">${e.kit===null?'':money(e.value)}</span></article>`).join('')}`;
}
function regras(){
  return`<label>Se a primeira linha terminar com dois pontos, ela vira o título. Cada linha seguinte é uma regra.<textarea id="rulestxt" rows="11">${esc(rulesText())}</textarea></label><div class="row"><button class="p" data-a="tvrules">Projetar regras na TV</button><button data-a="rulesreset">Restaurar texto inicial</button></div>`;
}
const rMesa=()=>$('mesa').innerHTML=mesaHtml(),rLado=()=>$('lado').innerHTML=ladoHtml();
function rPainel(){
  $('abas').innerHTML=ABAS.map(([k,t])=>`<button data-a="aba" data-k="${k}" aria-pressed="${k===rTab}">${t}</button>`).join('');
  $('painel').innerHTML={kits,carteiras,listas,auditoria,regras}[rTab]();
}
function render(){rMesa();rLado();rPainel()}
const up=()=>{save();render()};

function ask(text,yes){
  const d=$('dlg');d.innerHTML=`<p>${text}</p><div class="row"><button class="p" id="ok">Confirmar</button><button id="no">Voltar</button></div>`;
  $('ok').onclick=()=>{d.close();yes();up()};$('no').onclick=()=>d.close();d.showModal();
}
function projectMsg(){
  const t=tvDraft.trim();tvErr=t?'':'Digite a mensagem antes de projetar.';
  if(t){S.tv={mode:'msg',text:t,id:Date.now()};save()}
  rLado();focus('tvtxt');
}
function sendOffer(raw){
  const c=S.cur,last=lastOffer(),v=+(raw=String(raw).replace(/\D/g,''));
  if(!v||raw.length>7){bm={c:'bad',t:'digite o valor em reais, só números (de R$ 1 a R$ 9.999.999).'};rMesa();return focus('bv')}
  c.offers.push(v);S.tv=S.draw=null;bvDraft='';
  bm=last&&v<=last?{c:'bad',t:'está na TV, mas não é maior que o valor anterior ('+money(last)+').'}:{c:'',t:'Na TV: '+money(v)};
  up();focus('bv');
}
function goWho(){stopPay();S.pay=S.tv=S.draw=null;S.proc={id:Date.now(),v:lastOffer()};up();const r=$('q'+pk)||document.querySelector('.gente input');if(r)r.focus()}
function validate(){
  const v=lastOffer(),r=document.querySelector('.gente :checked');
  if(!r){bm={c:'bad',t:'escolha quem deu o lance.'};return rMesa()}
  const k=pk=+r.value,x=check(k,v);
  if(!x.ok){S.refused={k,id:Date.now(),m:x.tv};bm={c:'bad',t:'lance recusado. '+x.pc+' Escolha outro participante ou volte e mostre outro valor.'};up();return focus('q'+k)}
  S.proc=null;S.accepted={k,id:Date.now(),v};S.pay={k,v,id:Date.now(),list:x.list,more:!!x.list.more,sel:-1,show:false};up();espera();
}
function espera(){
  let n=PAY_DELAY;stopPay();
  cdI=setInterval(()=>{n--;if($('cd'))$('cd').textContent=Math.max(n,0)},1000);
  payT=setTimeout(()=>{stopPay();if(!S.pay)return;S.pay.show=true;save();rMesa();rLado();focus('pn')},PAY_DELAY*1000);
}
const perr=t=>{$('pmsg').className='msg bad';$('pmsg').textContent=t};
function selectCombo(i){
  S.pay.sel=i;save();
  document.querySelectorAll('.cbtn').forEach((b,j)=>b.classList.toggle('sel',j===i));
  $('pok').disabled=false;$('pn').value='';$('pmsg').textContent='';
  document.querySelector('.cbtn.sel').scrollIntoView({block:'nearest'});$('pn').focus({preventScroll:true});
}
function confirmPay(){
  const p=S.pay,c=S.cur;if(!p||!p.show)return;
  if(p.sel<0)return perr('escolha uma das combinações.');
  const n=p.list[p.sel],w=wallet(p.k);
  if(n.some((q,i)=>q>w[i])||val(n,c.roll)!==p.v)return perr('essa combinação não vale mais. Troque o participante e valide de novo.');
  entry('ok',{k:p.k,n,v:p.v});pk=-1;up();
}
const ACT={...KACT,
  aba:k=>{rTab=k;rPainel();if(k==='listas')focus('people');if(k==='kits')$('abas').scrollIntoView({block:'start'})},
  tvrules:()=>projectRules(),
  tvwait:()=>{S.tv={mode:'wait',id:Date.now()};up()},
  // Quem tem kit e nenhum arremate valendo agora (teste e estorno não contam). A lista fica como estava no clique.
  tvvaca:()=>{
    const g=S.names.flatMap((x,i)=>x?[i]:[]),names=g.filter(i=>!paidOk().some(e=>e.kit==i)).map(i=>S.names[i]).sort((a,b)=>a.localeCompare(b,'pt-BR'));
    if(!names.length){tvErr=g.length?'Todos os participantes com kit já arremataram algo.':'Ninguém recebeu kit ainda. Faça o sorteio primeiro.';return rLado()}
    S.tv={mode:'vaca',names,id:Date.now()};up();
  },
  tvback:()=>{S.tv=null;up()},
  csv:()=>csv(),
  draw1:()=>{const f=free();if(!f.length||!vagos())return;S.draw={name:f[rnd(f.length)],kit:null,id:Date.now()};S.banner=S.tv=null;up();$('mesa').scrollIntoView({block:'nearest'})},
  pick:k=>ask(`${esc(S.draw.name)} ficou com o kit ${+k+1}?`,()=>{S.tv=null;S.names[k]=S.draw.name;S.draw.kit=+k;if(!free().length)bm={c:'',t:'Todos os nomes já foram sorteados. Já pode abrir o leilão.'}}),
  hide:()=>{S.draw=S.tv=null;up()},
  open:()=>{S.cur.open=true;S.draw=S.banner=S.tv=null;bvDraft='';pk=-1;up();focus('bv')},
  cancel:()=>ask('Cancelar esta rodada e apagar os valores mostrados?',()=>entry('cancelada',null)),
  btv:()=>sendOffer($('bv').value),
  sobe:k=>sendOffer(lastOffer()+ +k),
  barr:()=>{if(lastOffer()){pk=-1;goWho()}},
  bundo:()=>{if(!S.cur.offers.length)return;S.cur.offers.pop();S.tv=null;bm={c:'',t:'Último valor apagado.'};up();focus('bv')},
  bspin:()=>{const c=S.cur;if(c.offers.length||c.rollId)return;c.roll=rnd(RL.length);c.rollId=Date.now();S.tv=S.draw=null;up();focus('bv')},
  bval:validate,gowho:goWho,
  bback:()=>{S.proc=null;up();focus('bv')},
  combo:k=>selectCombo(+k),pok:confirmPay,
  rulesreset:()=>ask('Restaurar o texto inicial das regras? As alterações feitas serão perdidas.',()=>{S.rules=null}),
  reset:()=>ask('Apagar o sorteio e todas as rodadas? A composição dos kits continua a mesma.',()=>{stopPay();S={...S,names:K.map(()=>''),log:[],cur:blank(),draw:null,banner:null,tv:null,proc:null,pay:null}}),
  void:k=>{const w=$('why'+k),t=w.value.trim();if(!t){w.placeholder='Escreva o motivo';return w.focus()}const x=S.log[k-1];x.status='estornado';x.note=t+' ('+new Date().toLocaleString('pt-BR')+')';up()}
};
{
  const m=document.querySelector('main');
  m.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b){tvErr='';ACT[b.dataset.a](b.dataset.k)}});
  m.addEventListener('submit',e=>{e.preventDefault();projectMsg()});
  m.addEventListener('input',e=>{const t=e.target;if(t.id==='prize')S.cur.prize=t.value;if(t.id==='tvtxt')tvDraft=t.value;if(t.id==='bv')bvDraft=t.value;if(t.id==='rulestxt')S.rules=t.value;if(t.name==='quem')pk=+t.value;if(kf&&$('painel').contains(t))kInput(t)});
  m.addEventListener('change',e=>{
    const t=e.target;
    if(t.id==='prize'||t.id==='rulestxt')save();
    if(t.id==='test'){S.cur.test=!!t.value;save()}
    if(t.dataset.name){S.names[t.dataset.name]=t.value.trim();save()}
    if(t.dataset.list){S[t.dataset.list]=t.value;save()}
    // Redesenha depois do clique que tirou o foco, para esse clique não se perder.
    if(t.dataset.name||t.dataset.list)setTimeout(()=>{if(!$('mesa').contains(document.activeElement)||document.activeElement.tagName==='BUTTON')rMesa()},250);
  });
  m.addEventListener('keydown',e=>{
    if(e.key!=='Enter')return;const t=e.target;
    if(t.id==='bv'){e.preventDefault();sendOffer(t.value)}
    else if(t.name==='quem'){e.preventDefault();validate()}
    else if(t.id==='pn'){e.preventDefault();const raw=t.value.trim(),i=+raw-1;
      if(!raw)confirmPay();else if(Number.isInteger(i)&&i>=0&&i<S.pay.list.length)selectCombo(i);else{perr('número inválido. Use de 1 a '+S.pay.list.length+'.');t.select()}}
  });
}
// Se a página for atualizada enquanto está aberta, o que estava sendo montado volta.
{const h=window.claude&&claude.hot;if(h&&h.ready&&h.snapshot){h.snapshot(()=>({kf,kt,rTab,tvDraft,bvDraft}));h.ready(d=>{if(d&&d.rTab){({kf,kt,rTab,tvDraft,bvDraft}=d);if(doc)render()}})}}
