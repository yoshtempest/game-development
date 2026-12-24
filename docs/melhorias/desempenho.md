# Desempenho (#664, #668)

Medido no Chromium com CPU reduzida, na batalha do Bode, original → atual.

| CPU | Renders/s | FPS | Script |
|---|---|---|---|
| 4x mais lenta | 58 → 36 | 54 → 59 | 62% → 35% |
| 8x mais lenta | 23 → 19 | 23 → 32 | 61% → 45% |

## Feito

- Um relógio único de batalha (`utils/gameTicker.ts`). Timer novo de batalha usa `setGameInterval`.
- `useEagerState`: estado que muda por tick não renderiza quando nada mudou.
- Modo desempenho (`utils/battlePerformance.ts`): em aparelho lento desenha a cada 60 ms; a simulação segue a cada 20 ms. Config → Batalha → Modo desempenho.
- Câmera, fundo e lutadores movidos por `transform`.
- O líder do co-op não reenvia snapshot idêntico.

## Falta

- Medir em celular real.
- Dividir o `BattleScene`: hoje cada desenho refaz a cena inteira.
- Rollback e previsão no online (#668).

## Tamanho de `public`

- 15 músicas de fundo (58 MB) não são citadas em `src/`. Elas continuam em `public/`, mas `vite/unusedSongs.ts` as deixa fora do `dist/` e do pacote offline. Basta uma cena citar a música para ela voltar.
- Os cenários são o maior peso que resta: 97 MB de `.svg` que só embrulham um PNG em base64. Em WebP pesariam uma fração disso. **Precisa do autor**: o `migrate_svg_to_webp.py` da raiz já faz a conversão, e o agente não edita imagem.
- Arquivos idênticos somam só 5 MB, e juntá-los obrigaria a mexer em caminhos montados pelo nome do personagem: não compensa.
