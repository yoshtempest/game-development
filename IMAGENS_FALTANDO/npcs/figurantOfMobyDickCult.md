# Figurante do Culto de Moby Dick (`figurantOfMobyDickCult`)

## Sprites

- [ ] `/assets/npcs/enemies/figurantOfMobyDickCult/default.webp`
- [ ] `/assets/npcs/enemies/figurantOfMobyDickCult/face.webp`
- [ ] `/assets/npcs/enemies/figurantOfMobyDickCult/right.webp`
- [ ] `/assets/npcs/enemies/figurantOfMobyDickCult/walk.webp`

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/figurantOfMobyDickCult/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/figurantOfMobyDickCult/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/figurantOfMobyDickCult/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/figurantOfMobyDickCult/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/figurantOfMobyDickCult/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/figurantOfMobyDickCult/meleeAttack.webp` — golpe corpo a corpo / contra-ataque em batalha; hoje cai em `default.webp` ou `walk.webp`

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/figurantOfMobyDickCult/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/figurantOfMobyDickCult/defeat.mp3` — fala no fim da luta (#216)
