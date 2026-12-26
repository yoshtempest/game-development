# Vaca Faminta (`hungryCow`)

## Sprites

- [ ] `/assets/npcs/enemies/hungryCow/default.webp`
- [ ] `/assets/npcs/enemies/hungryCow/right.webp`

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/hungryCow/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/hungryCow/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/hungryCow/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/hungryCow/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/hungryCow/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/hungryCow/meleeAttack.webp` — golpe corpo a corpo / contra-ataque em batalha; hoje cai em `default.webp` ou `walk.webp`

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/hungryCow/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/hungryCow/defeat.mp3` — fala no fim da luta (#216)
