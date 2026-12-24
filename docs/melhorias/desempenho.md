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
- O tremor da câmera vai direto ao elemento (`style.translate`) em vez de virar estado. Com isso e com o contexto da provocação separado, a cena caiu de 26 para 19 desenhos/s (Marshadow × Bode, CPU 4x mais lenta), e os que não mudavam nada, de 10 para 3. FPS e script quase não mudaram (40% → 39%, dentro do ruído): o ganho é menor que a queda nos desenhos sugere.
- O líder do co-op não reenvia snapshot idêntico.

## Falta

- Medir em celular real: o medidor já existe, siga `medir-no-celular.md`.
- O que custa num desenho da cena não é a tela, é rodar os ganchos: ~15% da thread, dos quais ~10% são `useBattleCombat`, que monta as habilidades de **todos** os personagens. Mundo, HUD e botões somam ~4%, então memorizá-los não compensa.
- Rollback no online (#668): ver `online.md`.

## Tamanho de `public`

- 15 músicas de fundo (58 MB) não são citadas em `src/`. Elas continuam em `public/`, mas `vite/unusedSongs.ts` as deixa fora do `dist/` e do pacote offline. Basta uma cena citar a música para ela voltar.
- Os cenários são o maior peso que resta: 97 MB de `.svg` que só embrulham um PNG em base64. Em WebP pesariam uma fração disso. **Precisa do autor**: o `migrate_svg_to_webp.py` da raiz já faz a conversão, e o agente não edita imagem.
- Arquivos idênticos somam só 5 MB, e juntá-los obrigaria a mexer em caminhos montados pelo nome do personagem: não compensa.
