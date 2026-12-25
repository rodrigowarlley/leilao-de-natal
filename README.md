# Leilão de Natal

Sistema de controle de leilão fictício: montagem de kits de cédulas, sorteio, lances, pagamento sem troco, auditoria e tela para a TV.

## Onde funciona

A página foi feita para rodar como artefato no Claude, que fornece o banco de dados e o download do CSV. Aberta fora dele (por exemplo, no GitHub Pages), a mesa aparece, mas nada é salvo e a tela da TV não funciona.

Endereços: `#tv` abre direto a tela da TV; `#central` abre só a mesa do leiloeiro. Use a mesa em uma só janela por vez.

## Arquivos

- `index.html`: página pronta, gerada por `build.py`. Não edite à mão.
- `central.html`, `central.css`, `central.js`: mesa do leiloeiro.
- `kits.js`: aba de montagem dos kits.
- `combos.js`: combinações de pagamento e roleta.
- `vaca.js`: tela "Mão de Vaca".
- `original.html`: versão original, de onde `build.py` tira a tela da TV e parte das regras.

## Gerar e testar

    python3 build.py
    node eq.js     # compara as combinações com a versão original
    node test.js   # leilão completo (precisa do Playwright)
    node tk.js     # montagem de kits (precisa do Playwright)
    node tv.js     # Mão de Vaca (precisa do Playwright)
