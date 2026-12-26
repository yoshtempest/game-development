# Jhowsimar (`jhowsimar`)

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/jhowsimar/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/jhowsimar/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/jhowsimar/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/jhowsimar/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `walk.webp` em `getSpritePath`
- [ ] `/assets/npcs/enemies/jhowsimar/block.webp` — bloqueando em batalha; hoje cai em `walk.webp` em `getSpritePath`

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/jhowsimar/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/jhowsimar/defeat.mp3` — fala no fim da luta (#216)
