const vacaHtml=n=>`<h1 class="pop" style="font-size:min(9vw,16vh)">Mão de Vaca</h1><div class="vaca">${n.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`;
// Maior letra em que todos os nomes cabem, testando de 1 a 6 colunas.
function fitVaca(){
  const l=document.querySelector('#tvbox .vaca');if(!l)return;
  const n=l.children.length,H=innerHeight*.94-document.querySelector('#tvbox h1').offsetHeight-innerWidth*.05,W=innerWidth*.9;
  let best={f:0,c:1};
  for(let c=1;c<=Math.min(6,n);c++){
    l.style.gridTemplateColumns=`repeat(${c},auto)`;
    let lo=8,hi=Math.floor(Math.min(innerWidth*.07,innerHeight*.13));
    while(lo<=hi){const f=(lo+hi)>>1;l.style.fontSize=f+'px';if(l.offsetWidth<=W&&l.offsetHeight<=H){if(f>best.f)best={f,c};lo=f+1}else hi=f-1}
  }
  l.style.gridTemplateColumns=`repeat(${best.c},auto)`;l.style.fontSize=(best.f||8)+'px';
}
