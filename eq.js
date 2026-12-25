const fs=require('fs'),cut=(s,a,b)=>{const i=s.indexOf(a);return s.slice(i,s.indexOf(b,i))};
const O=fs.readFileSync('original.html','utf8'),N=fs.readFileSync('index.html','utf8');
const o=new Function(cut(O,'const D=[','function save(){')+cut(O,'const lex=','function check(')+';return {combos,K,RL,val}')();
const n=new Function(cut(N,'const D0=[','function save(){')+cut(N,'const lex=','function check(')+';return {combos,roleta}')();
let c=0,mx=0,dif=0,over=0;const seen=new Set();
for(const k of o.K){if(seen.has(k.join()))continue;seen.add(k.join());for(let r=-1;r<8;r++){const T=o.val(k,r);for(let v=1;v<=T;v+=r<0?3:23){const a=o.combos(k,v,r);mx=Math.max(mx,a.length);const b=n.combos(k,v,r);c++;if(a.length>150){over++;if(JSON.stringify(a.slice(0,150))!==JSON.stringify([...b]))dif++}else if(JSON.stringify(a)!==JSON.stringify([...b]))dif++}}}
console.log({casos:c,maxCombos:mx,acimaDoLimite:over,diferentes:dif});
for(const d of[[100],[50,10],[1000,500,100,50,20,10,5,1]])console.log(d,JSON.stringify(n.roleta(d)));
const w=[12,12,12,12,13,13,13,13];let t=Date.now();// pior caso: 100 notas, valores altos, D padrao +
const p=new Function(cut(N,'const D0=[','function save(){')+cut(N,'const lex=','function check(')+';S.kits={d:[4000,2000,1000,500,200,50,7,1],k:[]};setKits();return combos')();
const x=p(w,49999,-1);console.log('pior caso',x.length,x.more,Date.now()-t,'ms');
