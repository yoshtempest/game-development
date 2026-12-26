# Baal (`baal`)

## Sprites

- [ ] `/assets/npcs/enemies/baal/face.webp`
- [ ] `/assets/npcs/enemies/baal/right.webp`
- [ ] `/assets/npcs/enemies/baal/walk.webp`

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/baal/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/baal/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/baal/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/baal/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/baal/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/baal/meleeAttack.webp` — golpe corpo a corpo / contra-ataque em batalha; hoje cai em `default.webp` ou `walk.webp`

## Pedidas em issues

- [ ] Imagens das habilidades dele (#291)

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/baal/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/baal/defeat.mp3` — fala no fim da luta (#216)
