# Fischer (`fischer`)

## Sprites

- [ ] `/assets/npcs/enemies/fischer/face.webp`
- [ ] `/assets/npcs/enemies/fischer/right.webp`
- [ ] `/assets/npcs/enemies/fischer/walk.webp`

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/fischer/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/fischer/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/fischer/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/fischer/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/fischer/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/fischer/meleeAttack.webp` — golpe corpo a corpo / contra-ataque em batalha; hoje cai em `default.webp` ou `walk.webp`

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/fischer/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/fischer/defeat.mp3` — fala no fim da luta (#216)
