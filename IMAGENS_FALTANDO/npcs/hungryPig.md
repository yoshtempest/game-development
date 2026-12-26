# Porco Faminto (`hungryPig`)

## Sprites

- [ ] `/assets/npcs/enemies/hungryPig/default.webp`
- [ ] `/assets/npcs/enemies/hungryPig/right.webp`

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/hungryPig/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/hungryPig/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/hungryPig/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/hungryPig/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/hungryPig/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/hungryPig/meleeAttack.webp` — golpe corpo a corpo / contra-ataque em batalha; hoje cai em `default.webp` ou `walk.webp`

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/hungryPig/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/hungryPig/defeat.mp3` — fala no fim da luta (#216)
