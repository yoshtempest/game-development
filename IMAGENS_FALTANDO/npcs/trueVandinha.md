# Verdadeira Vandinha (`trueVandinha`)

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/trueVandinha/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/trueVandinha/phase2/pushed.webp` — empurrado na fase 2 (#244)
- [ ] `/assets/npcs/enemies/trueVandinha/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/trueVandinha/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/trueVandinha/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/trueVandinha/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/trueVandinha/meleeAttack.webp` — golpe corpo a corpo / contra-ataque em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/trueVandinha/phase2/idle.webp` — parado na fase 2; hoje cai no fallback
- [ ] `/assets/npcs/enemies/trueVandinha/phase2/block.webp` — bloqueando na fase 2; hoje cai no fallback
- [ ] `/assets/npcs/enemies/trueVandinha/phase2/meleeAttack.webp` — ataque corpo a corpo na fase 2; hoje cai no fallback
- [ ] `/assets/npcs/enemies/trueVandinha/phase2/pitch.webp` — transição para a fase 2 (`pitch`); hoje redirecionado para `phase2/idle.webp` em `getSpritePath`

## Pedidas em issues

- [ ] Imagens das habilidades dele (#291)

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/trueVandinha/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/trueVandinha/defeat.mp3` — fala no fim da luta (#216)
