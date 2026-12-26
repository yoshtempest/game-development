# Baiano (`baiano`)

## Sprites

- [ ] `/assets/npcs/enemies/baiano/default.webp`
- [ ] `/assets/npcs/enemies/baiano/walk.webp`

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/baiano/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/baiano/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/baiano/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/baiano/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/baiano/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/baiano/meleeAttack.webp` — golpe corpo a corpo / contra-ataque em batalha; hoje cai em `default.webp` ou `walk.webp`

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/baiano/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/baiano/defeat.mp3` — fala no fim da luta (#216)
