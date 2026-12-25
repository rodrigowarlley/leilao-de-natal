// Kits criados na mesa (S.kits) ou os 24 originais. As cédulas ficam sempre da maior para a menor.
function setKits(){const x=S.kits;D=x?x.d:D0;K=x?x.k:K0;RL=x&&x.d.join()!==D0.join()?roleta(x.d):RL0}
// Roleta para outras cédulas, na ideia da original: as maiores passam a valer 10 vezes menos, e as menores, 10 vezes mais.
function roleta(d){
  const n=d.length,novo=i=>i<n/2&&d[i]>1&&n>1?Math.max(1,Math.round(d[i]/10)):d[i]*10,um=i=>[i,novo(i)];
  const pontas=d.map((_,i)=>i%2?n-1-(i>>1):i>>1).slice(0,6),r=pontas.map(i=>[um(i)]);
  if(n>1)r.push([um(0),um(n-1)]);if(n>3)r.push([um(1),um(n-2)]);
  return Array.from({length:8},(_,i)=>r[i%r.length]);
}
// Combinações de notas do kit que formam o valor exato. Ordem: menos notas primeiro; empate: menos notas grandes.
// min/max[i][s] = menor e maior número de notas, da cédula i em diante, que somam s. Assim a busca só entra em caminhos possíveis.
const MAXC=150;
function combos(w,v,m){
  const f=fv(m),n=f.length,out=[],min=[],max=[];
  min[n]=new Int16Array(v+1).fill(-1);min[n][0]=0;max[n]=min[n];
  for(let i=n-1;i>=0;i--){
    const a=min[i]=new Int16Array(v+1).fill(-1),b=max[i]=new Int16Array(v+1).fill(-1),pa=min[i+1],pb=max[i+1];
    for(let s=0;s<=v;s++)for(let q=0,r=s;q<=w[i]&&r>=0;q++,r-=f[i])if(pa[r]>=0){
      if(a[s]<0||pa[r]+q<a[s])a[s]=pa[r]+q;
      if(pb[r]+q>b[s])b[s]=pb[r]+q;
    }
  }
  if(min[0][v]<0)return out;
  const cur=Array(n).fill(0);let passos=0;
  const go=(i,left,c)=>{
    if(out.length>MAXC||passos++>2e6)return;
    if(i===n){out.push([...cur]);return}
    for(let q=0;q<=w[i]&&q<=c&&q*f[i]<=left;q++){
      const r=left-q*f[i];
      if(min[i+1][r]>=0&&min[i+1][r]<=c-q&&max[i+1][r]>=c-q){cur[i]=q;go(i+1,r,c-q)}
    }
    cur[i]=0;
  };
  for(let c=min[0][v];c<=max[0][v]&&out.length<=MAXC&&passos<=2e6;c++)go(0,v,c);
  if(out.length>MAXC){out.length=MAXC;out.more=true}else if(passos>2e6)out.more=true;
  return out;
}
