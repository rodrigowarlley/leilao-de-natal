const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),x=await b.newContext({viewport:{width:1280,height:800}});
let store=JSON.stringify({names:Array(24).fill(''),log:[],cur:{prize:'',test:false,offers:[],roll:-1,rollId:0,open:false},people:'Ana\nBruno\nCarla',prizes:'Panetone\n?Vinho\nCesta'});
await x.exposeFunction('_get',()=>store);await x.exposeFunction('_set',j=>{store=j});
await x.addInitScript(()=>{window.claude={use:async n=>n==='db'?{doc:()=>({get:async()=>({exists:true,data:()=>({json:J}),...(globalThis.J=await _get(),{})}),set:async d=>_set(d.json),onSnapshot:f=>{let l;setInterval(async()=>{const j=await _get();if(j!==l){l=j;f({exists:true,data:()=>({json:j})})}},60)}})}:{save:async()=>{}}}});
const p=await x.newPage(),t=await x.newPage();for(const q of[p,t])q.on('pageerror',e=>console.log('ERR',e.message));
const u='file://'+process.cwd()+'/index.html';await p.goto(u);await t.goto(u+'#tv');
const st=()=>JSON.parse(store),c=s=>p.click(s),shot=n=>p.screenshot({path:`s-${n}.png`}),W=ms=>p.waitForTimeout(ms);
await W(500);await shot('livre');
for(let i=0;i<3;i++){await c('#mesa [data-a=draw1]');if(!i)await shot('kit');await c(`[data-a=pick][data-k="${i}"]`);await c('#ok')}
console.log('nomes',st().names.slice(0,3));
await c('[data-a=open]');await p.keyboard.type('100');await p.keyboard.press('Enter');await c('[data-a=sobe][data-k="50"]');await W(300);
console.log('ofertas',st().cur.offers,'TV:',(await t.innerText('#tvbox')).replace(/\n+/g,' | '));await W(900);await shot('lances');await t.screenshot({path:'s-tv.png'});
await c('[data-a=barr]');await W(200);await shot('quem');await p.keyboard.press('Space');await p.keyboard.press('Enter');await W(300);console.log('espera',st().pay&&st().pay.show);
await p.reload();await W(5700);console.log('retomou apos recarregar',st().pay.show);await shot('pagar');
await p.keyboard.type('1');await p.keyboard.press('Enter');console.log('foco',await p.evaluate(()=>document.activeElement.id));
await p.fill('#pn','1');await p.press('#pn','Enter');await p.press('#pn','Enter');await W(200);
console.log('log',st().log.map(e=>[e.status,e.value,e.paid]));console.log(await p.innerText('#painel p'));
await c('[data-k=auditoria]');await shot('fim');await p.fill('#why1','erro');await c('[data-a=void]');console.log('estorno',st().log[0].status);
// recusa, roleta, cancelar
await c('[data-a=open]');await c('[data-a=bspin]');await p.fill('#bv','9999');await p.press('#bv','Enter');await c('[data-a=barr]');await c('.gente label');await c('[data-a=bval]');console.log('recusa:',await p.innerText('#pmsg'));
await c('[data-a=bback]');await W(4500);await shot('roleta');await c('[data-a=cancel]');await c('#ok');console.log('cancel',st().log[1].status);
for(const k of['carteiras','listas','auditoria','regras']){await c(`#abas [data-k=${k}]`)}
await c('#painel [data-a=tvrules]');console.log('tv',st().tv.mode);await c('[data-a=tvback]');
await c('[data-a=open]');await p.fill('#bv','150');await p.press('#bv','Enter');
for(const w of[720,390,360]){await p.setViewportSize({width:w,height:850});await W(100);console.log(w,await p.evaluate(()=>document.documentElement.scrollWidth));await p.screenshot({path:`s-${w}.png`,fullPage:w===390})}
await p.emulateMedia({colorScheme:'dark'});await p.setViewportSize({width:1280,height:800});await c('#abas [data-k=carteiras]');await shot('dark');
await b.close()})().catch(e=>{console.error(e);process.exit(1)})
