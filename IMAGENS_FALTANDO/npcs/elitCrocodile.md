# Crocodilo de Elite (`elitCrocodile`)

## Sprites

- [ ] `/assets/npcs/enemies/elitCrocodile/face.webp`
- [ ] `/assets/npcs/enemies/elitCrocodile/right.webp`
- [ ] `/assets/npcs/enemies/elitCrocodile/walk.webp`

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/elitCrocodile/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/elitCrocodile/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/elitCrocodile/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/elitCrocodile/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/elitCrocodile/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/elitCrocodile/meleeAttack.webp` — golpe corpo a corpo / contra-ataque em batalha; hoje cai em `default.webp` ou `walk.webp`

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/elitCrocodile/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/elitCrocodile/defeat.mp3` — fala no fim da luta (#216)
