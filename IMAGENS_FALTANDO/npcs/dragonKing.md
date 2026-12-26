# Rei Dragão (`dragonKing`)

## Sprites

- [ ] `/assets/npcs/enemies/dragonKing/face.webp`
- [ ] `/assets/npcs/enemies/dragonKing/right.webp`
- [ ] `/assets/npcs/enemies/dragonKing/walk.webp`
- [ ] `/assets/npcs/enemies/dragonKing/meleeAttack.webp`

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/dragonKing/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/dragonKing/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/dragonKing/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/dragonKing/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/dragonKing/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`

## Pedidas em issues

- [ ] Imagens das habilidades dele (#291)

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/dragonKing/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/dragonKing/defeat.mp3` — fala no fim da luta (#216)
