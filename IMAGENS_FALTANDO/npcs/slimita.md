# Slimita (`slimita`)

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/slimita/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/slimita/phase2/pushed.webp` — empurrado na fase 2 (#244)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/slimita/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/slimita/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/slimita/phase2/jumping.webp` — pulo na fase 2; hoje redirecionado para `phase2/air.webp` em `getSpritePath`
- [ ] `/assets/npcs/enemies/slimita/phase2/block.webp` — bloqueando na fase 2; hoje cai no fallback
- [ ] `/assets/npcs/enemies/slimita/phase2/meleeAttack.webp` — ataque corpo a corpo na fase 2; hoje cai no fallback
- [ ] `/assets/npcs/enemies/slimita/phase2/pitch.webp` — transição para a fase 2 (`pitch`); hoje redirecionado para `phase2/idle.webp` em `getSpritePath`

## Pedidas em issues

- [ ] Imagens das habilidades dele (#291)

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/slimita/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/slimita/defeat.mp3` — fala no fim da luta (#216)
