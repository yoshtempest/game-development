# Moby Dick (`mobyDick`)

## Sprites

- [ ] `/assets/npcs/enemies/mobyDick/default.webp`
- [ ] `/assets/npcs/enemies/mobyDick/right.webp`

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/mobyDick/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/mobyDick/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/mobyDick/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/mobyDick/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/mobyDick/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/mobyDick/meleeAttack.webp` — golpe corpo a corpo / contra-ataque em batalha; hoje cai em `default.webp` ou `walk.webp`

## Pedidas em issues

- [ ] Imagens das habilidades dele (#291)

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/mobyDick/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/mobyDick/defeat.mp3` — fala no fim da luta (#216)
