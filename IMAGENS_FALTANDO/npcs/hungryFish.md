# Peixe Faminto (`hungryFish`)

## Sprites

- [ ] `/assets/npcs/enemies/hungryFish/default.webp`
- [ ] `/assets/npcs/enemies/hungryFish/right.webp`

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/hungryFish/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/hungryFish/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/hungryFish/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/hungryFish/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/hungryFish/meleeAttack.webp` — golpe corpo a corpo / contra-ataque em batalha; hoje cai em `default.webp` ou `walk.webp`

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/hungryFish/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/hungryFish/defeat.mp3` — fala no fim da luta (#216)
