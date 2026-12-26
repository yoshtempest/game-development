# Ains (`ains`)

## Sprites

- [ ] `/assets/npcs/enemies/ains/face.webp`
- [ ] `/assets/npcs/enemies/ains/right.webp`
- [ ] `/assets/npcs/enemies/ains/walk.webp`
- [ ] `/assets/npcs/enemies/ains/meleeAttack.webp`

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/ains/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/ains/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/ains/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/ains/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/ains/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`

## Pedidas em issues

- [ ] Imagens das habilidades dele (#291)

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/ains/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/ains/defeat.mp3` — fala no fim da luta (#216)
