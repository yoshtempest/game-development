# Vigia Landô (`vigiaLando`)

## Sprites

- [ ] `/assets/npcs/enemies/vigiaLando/default.webp` — #333
- [ ] `/assets/npcs/enemies/vigiaLando/walk.webp` — #333
- [ ] `/assets/npcs/enemies/vigiaLando/meleeAttack.webp` — #333
- [ ] `/assets/npcs/enemies/vigiaLando/startDash.webp` — #333
- [ ] `/assets/npcs/enemies/vigiaLando/inDash.webp` — #333
- [ ] `/assets/npcs/enemies/vigiaLando/face.webp` — rosto: HUD, carta e replay (#497)

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/vigiaLando/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/vigiaLando/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/vigiaLando/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/vigiaLando/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/vigiaLando/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/vigiaLando/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/vigiaLando/defeat.mp3` — fala no fim da luta (#216)
