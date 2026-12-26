# Figurante do Culto do Rei Dragão (`figurantOfDragonKingCult`)

## Sprites

- [ ] `/assets/npcs/enemies/figurantOfDragonKingCult/default.webp`
- [ ] `/assets/npcs/enemies/figurantOfDragonKingCult/face.webp`
- [ ] `/assets/npcs/enemies/figurantOfDragonKingCult/right.webp`
- [ ] `/assets/npcs/enemies/figurantOfDragonKingCult/walk.webp`

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/figurantOfDragonKingCult/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/figurantOfDragonKingCult/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/figurantOfDragonKingCult/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/figurantOfDragonKingCult/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/figurantOfDragonKingCult/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/figurantOfDragonKingCult/meleeAttack.webp` — golpe corpo a corpo / contra-ataque em batalha; hoje cai em `default.webp` ou `walk.webp`

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/figurantOfDragonKingCult/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/figurantOfDragonKingCult/defeat.mp3` — fala no fim da luta (#216)
