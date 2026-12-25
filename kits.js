// Montagem dos kits. kf = formulário; kt = tabela gerada (uma linha por kit), que pode ser ajustada à mão.
const PRONTOS=[['Pequeno',[0,2,3,4,5,2,5]],['Médio',[2,3,3,4,5,2,5]],['Grande',[5,6,5,4,5,2,5]]];
const MAXK=60,MAXN=100,MAXV=100000,MAXT=8;
let kf=null,kt=[];
const kIni=()=>({modo:'total',n:K.length,sobra:'dividir',c:D.map((v,i)=>({v,q:sum(K.map(k=>k[i]))}))});
const sum=a=>a.reduce((x,y)=>x+y,0);
const kval=k=>sum(k.map((q,i)=>q*kf.c[i].v));
const kTrava=()=>S.cur.open?'Há uma rodada aberta. Conclua ou cancele a rodada para mudar os kits.':S.log.some(e=>e.paid||e.roll>=0)?'O leilão já tem rodadas registradas com estes kits. Para montar outros, baixe a auditoria, se quiser guardar, e zere o leilão.':'';
// Iguais: a mesma quantidade em todos. Total: reparte por igual; cada nota que sobra vai para o kit com menor saldo no momento.
function gerar(){
  const n=Math.min(Math.max(kf.n||0,0),MAXK),c=kf.c;
  if(kf.modo==='igual'){kt=Array.from({length:n},()=>c.map(x=>x.q));return}
  kt=Array.from({length:n},()=>c.map(x=>n?Math.floor(x.q/n):0));
  if(kf.sobra!=='dividir'||!n)return;
  c.map((x,i)=>i).sort((a,b)=>c[b].v-c[a].v).forEach(i=>{
    for(let r=c[i].q%n;r>0;r--){
      let m=0;kt.forEach((k,j)=>{const a=kval(k),b=kval(kt[m]);if(a<b||a===b&&sum(k)<sum(kt[m]))m=j});
      kt[m][i]++;
    }
  });
}
function kErros(){
  const c=kf.c,e=[],vs=c.map(x=>x.v);
  if(!(kf.n>=1&&kf.n<=MAXK))e.push(`Use de 1 a ${MAXK} kits.`);
  if(vs.some(v=>!(v>=1&&v<=10000)))e.push('Cada cédula precisa ter um valor de R$ 1 a R$ 10.000.');
  if(new Set(vs).size<vs.length)e.push('Há duas linhas com a mesma cédula. Junte as quantidades em uma só.');
  if(!e.length){
    const v=kt.findIndex(k=>!sum(k)),m=kt.findIndex(k=>sum(k)>MAXN),g=kt.findIndex(k=>kval(k)>MAXV);
    if(v>=0)e.push(`O kit ${v+1} está sem nenhuma nota.`);
    if(m>=0)e.push(`O kit ${m+1} tem mais de ${MAXN} notas.`);
    if(g>=0)e.push(`O kit ${g+1} passa de ${money(MAXV)}.`);
  }
  return e;
}
const faixa=v=>{const a=Math.min(...v),b=Math.max(...v);return a===b?money(a)+' cada':'de '+money(a)+' a '+money(b)};
function kResumo(){
  const e=kErros();
  if(e.length)return e.map(x=>`<p class="bad" role="alert">${x}</p>`).join('');
  const c=kf.c,tot=c.map((_,i)=>sum(kt.map(k=>k[i]))),gente=Math.max(list(S.people).length,S.names.filter(Boolean).length);
  let dif='';
  if(kf.modo==='total'){
    const fora=c.map((x,i)=>[x.q-tot[i],x.v]),t=f=>fora.filter(f).map(([q,v])=>Math.abs(q)+' × R$ '+v).join(', ');
    const s=t(x=>x[0]>0),f=t(x=>x[0]<0);
    dif=(s?`<p>Ficam fora dos kits: ${s}.</p>`:'')+(f?`<p class="bad">A tabela usa mais notas do que você informou: faltam ${f}.</p>`:'');
  }
  return `<p class="num" style="font-size:30px">${kt.length} ${kt.length===1?'kit':'kits'}, ${faixa(kt.map(kval))}</p><p>${sum(tot)} notas no total, valendo ${money(sum(kt.map(kval)))}.</p>${dif}${gente>kt.length?`<p class="bad">São ${gente} participantes para ${kt.length} kits: alguém ficará sem kit.</p>`:''}`;
}
function kTabela(){
  if(!kt.length)return '';
  const c=kf.c;
  return `<div class="scroll"><table class="kt"><tr><th>Kit</th>${c.map(x=>`<th>R$ ${x.v||'?'}</th>`).join('')}<th>Notas</th><th>Saldo</th></tr>
  ${kt.map((k,j)=>`<tr><td>${j+1}</td>${k.map((q,i)=>`<td><input id="kt${j}-${i}" data-kt="${j}-${i}" inputmode="numeric" autocomplete="off" value="${q}" aria-label="Kit ${j+1}, notas de R$ ${c[i].v}"></td>`).join('')}<td id="kn${j}">${sum(k)}</td><td class="s" id="ks${j}">${money(kval(k))}</td></tr>`).join('')}
  <tr><th>Separar</th>${c.map((_,i)=>`<th id="kc${i}">${sum(kt.map(k=>k[i]))}</th>`).join('')}<th id="kcn">${sum(kt.map(sum))}</th><th></th></tr></table></div>`;
}
function kAtualiza(tabela){
  $('kres').innerHTML=kResumo();$('kok').disabled=kErros().length>0;
  if(tabela)$('ktab').innerHTML=kTabela();
  else{kt.forEach((k,j)=>{$('kn'+j).textContent=sum(k);$('ks'+j).textContent=money(kval(k))});kf.c.forEach((_,i)=>$('kc'+i).textContent=sum(kt.map(k=>k[i])));$('kcn').textContent=sum(kt.map(sum))}
}
function kits(){
  const trava=kTrava();
  if(trava)return `<h3>Kits em uso: ${K.length}, ${faixa(K.map(k=>val(k)))}</h3><p>${trava}</p>${S.cur.open?'':'<button data-a="reset">Zerar sorteio e leilão</button>'}`;
  if(!kf){kf=kIni();kt=K.map(k=>[...k])}
  const t=kf.modo==='total';
  return `<div class="kform"><div><fieldset class="modo"><legend>Como montar</legend>
  <label><input type="radio" name="kmodo" id="kmt" value="total" ${t?'checked':''}><b>Repartir minhas cédulas</b><span>Informe quantas cédulas você tem de cada valor. Elas são divididas entre os kits.</span></label>
  <label><input type="radio" name="kmodo" id="kmi" value="igual" ${t?'':'checked'}><b>Kits todos iguais</b><span>Informe o que vai em um kit. A mesma composição vale para todos.</span></label></fieldset>
  ${t?'':`<p style="margin-bottom:4px">Começar de um modelo pronto:</p><div class="row" style="margin-top:0">${PRONTOS.map(([n,q],i)=>`<button data-a="kpronto" data-k="${i}">${n}, ${money(q.reduce((s,x,j)=>s+x*D0[j],0))}</button>`).join('')}</div>`}
  <div class="row"><label>Quantidade de kits<input id="kn" inputmode="numeric" autocomplete="off" value="${kf.n||''}"></label>${t?`<label style="flex:1 1 220px">Notas que sobram da divisão<select id="ksobra"><option value="dividir">Distribuir, equilibrando os saldos</option><option value="fora" ${kf.sobra==='fora'?'selected':''}>Deixar fora: kits idênticos</option></select></label>`:''}</div></div>
  <div><div class="ced"><span>Valor da cédula</span><span>${t?'Quantas você tem':'Quantas em cada kit'}</span><span></span>
  ${kf.c.map((x,i)=>`<label class="rs">R$ <input id="kv${i}" data-kv="${i}" inputmode="numeric" autocomplete="off" value="${x.v||''}" aria-label="Valor da cédula ${i+1}"></label><input id="kq${i}" data-kq="${i}" inputmode="numeric" autocomplete="off" value="${x.q}" aria-label="Quantidade da cédula ${i+1}"><button data-a="ktira" data-k="${i}" ${kf.c.length<2?'disabled':''} aria-label="Tirar a cédula de R$ ${x.v||'?'}">Tirar</button>`).join('')}</div>
  <div class="row"><button data-a="kmais" ${kf.c.length>=MAXT?'disabled':''}>Adicionar cédula</button></div></div></div>
  <div class="kfim"><div id="kres" role="status">${kResumo()}</div><div class="row"><button class="p" id="kok" data-a="kusar" ${kErros().length?'disabled':''}>Usar estes kits</button><button data-a="korig">Voltar aos 24 kits originais</button></div></div>
  <h3>Confira e ajuste kit por kit</h3><p class="mu">Mudar os campos acima refaz esta tabela. A linha "Separar" diz quantas notas de cada valor você vai usar.</p><div id="ktab">${kTabela()}</div>`;
}
function aplicaKits(novo){
  S.kits=novo;setKits();
  // Quem tinha um kit que deixou de existir volta para a fila do sorteio.
  const volta=S.names.slice(K.length).filter(Boolean),l=list(S.people);
  S.people=[...l,...volta.filter(x=>!l.includes(x))].join('\n');
  S.names=K.map((_,i)=>S.names[i]||'');S.draw=null;S.banner=null;kf=null;
}
const kSemente=()=>{const fora=S.names.slice(kt.length).filter(Boolean).length;return fora?` ${fora} ${fora===1?'pessoa volta':'pessoas voltam'} para a fila do sorteio.`:''};
const KACT={
  kpronto:i=>{kf.c=D0.map((v,j)=>({v,q:PRONTOS[i][1][j]}));gerar();rPainel()},
  kmais:()=>{kf.c.push({v:0,q:0});gerar();rPainel();focus('kv'+(kf.c.length-1))},
  ktira:i=>{kf.c.splice(i,1);gerar();rPainel()},
  kusar:()=>{
    if(kTrava()||kErros().length)return rPainel();
    // Guarda da maior para a menor cédula e sem as que ninguém recebeu.
    const o=kf.c.map((x,i)=>i).filter(i=>kt.some(k=>k[i])).sort((a,b)=>kf.c[b].v-kf.c[a].v);
    const novo={d:o.map(i=>kf.c[i].v),k:kt.map(k=>o.map(i=>k[i]))};
    ask(`Usar ${kt.length} ${kt.length===1?'kit':'kits'}, ${faixa(kt.map(kval))}?${kSemente()}`,()=>{aplicaKits(novo);bm={c:'',t:'Kits prontos: '+K.length+'.'};rTab='carteiras'});
  },
  korig:()=>ask('Voltar aos 24 kits originais?',()=>{aplicaKits(null);bm={c:'',t:'Kits originais de volta.'}})
};
const int=s=>{const r=String(s).replace(/\D/g,'').slice(0,6);return +r};
function kInput(t){
  const d=t.dataset;
  if(d.kt){const [j,i]=d.kt.split('-');kt[j][i]=int(t.value);kAtualiza(false);return}
  if(d.kv)kf.c[d.kv].v=int(t.value);
  else if(d.kq)kf.c[d.kq].q=int(t.value);
  else if(t.id==='kn')kf.n=int(t.value);
  else if(t.id==='ksobra')kf.sobra=t.value;
  else if(t.name==='kmodo'){
    if(t.value===kf.modo)return;
    // Converte a quantidade para não perder o que foi digitado.
    const n=kf.n||1;kf.c.forEach(x=>x.q=t.value==='igual'?Math.floor(x.q/n):x.q*n);
    kf.modo=t.value;gerar();rPainel();return focus(t.id);
  }else return;
  gerar();kAtualiza(true);
}
