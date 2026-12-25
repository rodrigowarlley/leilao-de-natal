const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),x=await b.newContext({viewport:{width:1280,height:900}});
let store=JSON.stringify({names:Array(24).fill(''),log:[],cur:{prize:'',test:false,offers:[],roll:-1,rollId:0,open:true},people:'Ana\nBruno\nCarla\nDavi',prizes:'Panetone'});
await x.exposeFunction('_get',()=>store);await x.exposeFunction('_set',j=>{store=j});
await x.addInitScript(()=>{window.claude={use:async n=>n==='db'?{doc:()=>({get:async()=>{const j=await _get();return{exists:true,data:()=>({json:j})}},set:async d=>_set(d.json),onSnapshot:f=>{let l;setInterval(async()=>{const j=await _get();if(j!==l){l=j;f({exists:true,data:()=>({json:j})})}},60)}})}:{save:async d=>{window.CSV=d.data}}}});
const p=await x.newPage(),t=await x.newPage();for(const q of[p,t])q.on('pageerror',e=>console.log('ERR',e.message));
const u='file://'+process.cwd()+'/index.html';await p.goto(u);await t.goto(u+'#tv');await p.waitForTimeout(400);
const st=()=>JSON.parse(store),c=s=>p.click(s),W=ms=>p.waitForTimeout(ms),shot=(n,f)=>p.screenshot({path:`k-${n}.png`,fullPage:!!f}),txt=async s=>(await p.innerText(s)).replace(/\n+/g,' | ');
await c('#abas [data-k=kits]');console.log('trava:',await txt('#painel'));
await c('[data-a=cancel]');await c('#ok');console.log('apos cancelar:',await txt('#kres'));
// repartir: 10x100, 7x50, 9x10 em 4 kits
while(await p.$$eval('[data-a=ktira]',e=>e.length)>3)await c('[data-a=ktira][data-k="3"]');
for(const[i,v,q]of[[0,100,10],[1,50,7],[2,10,9]]){await p.fill('#kv'+i,''+v);await p.fill('#kq'+i,''+q)}
await p.fill('#kn','4');console.log('repartir:',await txt('#kres'));await shot('rep',1);
console.log(await p.$$eval('[data-kt]',e=>e.map(x=>x.value).join(' ')));
await p.selectOption('#ksobra','fora');console.log('fora:',await txt('#kres'));
await p.selectOption('#ksobra','dividir');await p.fill('#kt0-0','9');console.log('ajuste:',await txt('#kres'));
await p.fill('#kv1','100');console.log('duplicada:',await txt('#kres'),await p.isDisabled('#kok'));await p.fill('#kv1','50');
await p.fill('#kn','3');console.log('poucos:',await txt('#kres'));
await c('#kmi');console.log('foco',await p.evaluate(()=>document.activeElement.id));await c('[data-a=kpronto][data-k="1"]');await p.fill('#kn','30');console.log('iguais:',await txt('#kres'));await shot('igual');
await c('#kmt');console.log('volta total:',await txt('#kres'));
for(const w of[720,360]){await p.setViewportSize({width:w,height:850});console.log(w,await p.evaluate(()=>document.documentElement.scrollWidth));if(w===360)await shot('360',1)}
await p.setViewportSize({width:1280,height:900});
await c('#kmi');while(await p.$$eval('[data-a=ktira]',e=>e.length)>2)await c('[data-a=ktira][data-k="2"]');
await p.fill('#kv0','30');await p.fill('#kq0','4');await p.fill('#kv1','1000');await p.fill('#kq1','2');await p.fill('#kn','3');await c('#kok');console.log(await txt('#dlg p'));await c('#ok');
console.log('salvo',JSON.stringify(st().kits),st().names.length,await txt('#painel p'),'|',await txt('#mesa'));
for(let i=0;i<3;i++){await c('#mesa [data-a=draw1]');await c(`[data-a=pick][data-k="${i}"]`);await c('#ok')}
console.log('sem vaga, sortear desabilitado:',await p.isDisabled('#mesa [data-a=draw1]'));
await p.reload();await W(300);await c('[data-a=open]');await p.fill('#bv','1060');await p.press('#bv','Enter');await c('[data-a=barr]');await c('.gente label');await c('[data-a=bval]');await W(5400);
console.log('tv:',(await t.innerText('#tvbox')).replace(/\n+/g,' | '));await c('.cbtn');await c('#pok');console.log(await txt('#painel p'));
await c('#abas [data-k=kits]');console.log('trava2:',await txt('#painel'));
await c('[data-a=open]');await c('[data-a=bspin]');await W(4200);console.log('roleta:',await txt('.rol'),'| tv',(await t.innerText('#reel')));await c('[data-a=cancel]');await c('#ok');
await c('#abas [data-k=auditoria]');await c('[data-a=csv]');console.log(await p.evaluate(()=>CSV.split('\r\n')[2]));
await c('#abas [data-k=kits]');await c('#painel [data-a=reset]');await c('#ok');console.log('zerado',st().names,st().kits.k.length);
await c('[data-a=korig]');await c('#ok');console.log('orig',st().kits,st().names.length);
await b.close()})().catch(e=>{console.error(e);process.exit(1)})
