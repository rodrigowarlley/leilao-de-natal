const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),x=await b.newContext({viewport:{width:1280,height:720}});
const nm=['Ana','Bruno','Carla','Davi'],e=(n,kit,o)=>({n,at:'',prize:'P',test:false,roll:-1,kit,paid:[0,1,0,0,0,0,0],value:100,offers:[100],status:'ok',note:'',...o});
let store=JSON.stringify({names:[...nm,...Array(20).fill('')],log:[e(1,0),e(2,1,{status:'estornado',note:'x'}),e(3,2,{test:true})],cur:{prize:'',test:false,offers:[],roll:-1,rollId:0,open:false},people:nm.join('\n')+'\nEva',prizes:''});
await x.exposeFunction('_get',()=>store);await x.exposeFunction('_set',j=>{store=j});
await x.addInitScript(()=>{window.claude={use:async n=>n==='db'?{doc:()=>({get:async()=>{const j=await _get();return{exists:true,data:()=>({json:j})}},set:async d=>_set(d.json),onSnapshot:f=>{let l;setInterval(async()=>{const j=await _get();if(j!==l){l=j;f({exists:true,data:()=>({json:j})})}},60)}})}:null}});
const p=await x.newPage(),t=await x.newPage();for(const q of[p,t])q.on('pageerror',e=>console.log('ERR',e.message));
const u='file://'+process.cwd()+'/index.html',go=async()=>{await p.goto(u);await p.reload();await p.waitForTimeout(300)};await go();await t.goto(u+'#tv');await t.waitForTimeout(300);
const btn='[data-a=tvvaca]',T=async()=>{await p.waitForTimeout(1100);return(await t.innerText('#tvbox')).replace(/\n+/g,' | ')};
await p.click(btn);console.log('tv:',await T());await t.screenshot({path:'v1.png'});await p.screenshot({path:'v2.png'});
await p.click('[data-a=tvback]');console.log('tirou:',await T());
const s=JSON.parse(store);s.names=Array.from({length:24},(_,i)=>i%5?'Pessoa '+(i+1):'Maria Aparecida '+(i+1));s.log=[];store=JSON.stringify(s);await go();await p.click(btn);await T();await t.screenshot({path:'v3.png'});
s.kits={d:[10],k:Array(60).fill([3])};s.names=Array.from({length:60},(_,i)=>'Participante '+(i+1));store=JSON.stringify(s);await go();await p.click(btn);await T();await t.screenshot({path:'v4.png'});
console.log('60 cabem:',await t.evaluate(()=>{const r=document.querySelector('.vaca').getBoundingClientRect();return[r.left>=0,r.right<=innerWidth,r.bottom<=innerHeight,document.querySelector('#tvbox h1').getBoundingClientRect().top>=0]}));
s.kits=null;s.tv=null;s.names=Array(24).fill('');store=JSON.stringify(s);await go();await p.click(btn);console.log(await p.innerText('#lado [role=alert]'));
s.names[0]='Ana';s.log=[e(1,0)];store=JSON.stringify(s);await go();await p.click(btn);console.log(await p.innerText('#lado [role=alert]'));
await b.close()})().catch(e=>{console.error(e);process.exit(1)})
