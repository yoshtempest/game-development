# Sr. Guaxinim (`srGuaxinim`)

## Sprites

- [ ] `/assets/npcs/enemies/srGuaxinim/default.webp`
- [ ] `/assets/npcs/enemies/srGuaxinim/face.webp`
- [ ] `/assets/npcs/enemies/srGuaxinim/right.webp`
- [ ] `/assets/npcs/enemies/srGuaxinim/walk.webp`

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/srGuaxinim/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/srGuaxinim/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/srGuaxinim/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/srGuaxinim/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/srGuaxinim/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/srGuaxinim/meleeAttack.webp` — golpe corpo a corpo / contra-ataque em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/srGuaxinim/attack.webp` — estado `attack` emitido pelo ataque; hoje cai no fallback `default.webp`/`walk.webp`

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/srGuaxinim/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/srGuaxinim/defeat.mp3` — fala no fim da luta (#216)
