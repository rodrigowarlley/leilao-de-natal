o=open('original.html',encoding='utf8').read()
def cut(a,b):
    i=o.index(a);return o[i:o.index(b,i)]
R=lambda n:open(n,encoding='utf8').read()
css=cut('#tv{position:fixed','.kits{')+cut('#ban{position','.combos{')+cut('.tvc{','.pcwheel{')+cut('@media(prefers-reduced-motion','</style>')
def rep(s,a,b):
    assert s.count(a)==1,(a,s.count(a));return s.replace(a,b)
A=cut('const D=[','function round(){')
B=rep(cut('const RULES0','function tvPanel(){'),"""Escreva algo em "Editar texto das regras".';rOpen=true;""","""Escreva algo na aba Regras.';rTab='regras';""")
C=cut('function csv(){',"$('app').addEventListener('input'")
A=rep(A,'const D=[','const D0=[');A=rep(A,'const RL=[','const RL0=[');A=rep(A,'const K=[','const K0=[')
A=rep(A,"const blank=","let D=D0,K=K0,RL=RL0;\nconst blank=")
A=rep(A,"people:'',","kits:null,people:'',")
A=rep(A,"S.cur={...blank(),...S.cur}}","S.cur={...blank(),...S.cur};setKits()}")
i=A.index('// Todas as combina');j=A.index('function check(')
A=A[:i]+R('combos.js')+A[j:]
T=cut('const fall=','</script>')
T=rep(T,"document.body.className='tv';$('snow')","stopPay();document.body.className='tv';$('snow')")
T=rep(T,"render();if(MODO==='tv')startTv();","render();if(MODO==='tv')startTv();else if(fase()==='espera')espera();")
T=rep(T,'>Combinações possíveis</h2>','>${p.more?n+" combinações com menos notas":"Combinações possíveis"}</h2>')
T=rep(T,":o.mode==='rules'?rulesHtml(o.text)",":o.mode==='vaca'?vacaHtml(o.names):o.mode==='rules'?rulesHtml(o.text)")
T=rep(T,"if(S.pay&&S.pay.show&&!o)fitCombos();","if(S.pay&&S.pay.show&&!o)fitCombos();if(o&&o.mode==='vaca')fitVaca();")
T=rep(T,"S.tv.mode==='rules')","(S.tv.mode==='rules'||S.tv.mode==='vaca'))")
T=rep(T,"'calm',!!(S.pay&&S.pay.show&&!o)","'calm',!!(o?o.mode==='vaca':S.pay&&S.pay.show)")
T=R('vaca.js')+T
tv=cut('<div id="tv">','<dialog id="dlg">')
html=f'''<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Leilão de Natal: nova mesa</title>
<meta name="claude:search" content="Mesa de controle de um leilão de Natal com dinheiro fictício. O leiloeiro monta os kits de cédulas, repartindo as notas ou criando kits iguais, conduz sorteio, lances, vencedor e pagamento em uma só tela vinho com o preço em destaque, vê o que está na TV, confere se o kit paga o valor sem troco e exporta a auditoria. Também abre como tela da TV.">
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700&family=Barlow:wght@400;600;700&family=Bricolage+Grotesque:wght@400;700&display=swap" rel="stylesheet">
<style>
{R('central.css')}/* Tela da TV: igual à versão original */
{css}</style></head><body>
{R('central.html')}{tv}<dialog id="dlg"></dialog>
<script>
{A}{B}{C}{R('kits.js')}{R('central.js')}
{T}</script>
</body></html>
'''
open('index.html','w',encoding='utf8').write(html)
