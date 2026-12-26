# Figurante do Culto de Baal (`figurantOfBaalCult`)

## Sprites

- [ ] `/assets/npcs/enemies/figurantOfBaalCult/default.webp`
- [ ] `/assets/npcs/enemies/figurantOfBaalCult/face.webp`
- [ ] `/assets/npcs/enemies/figurantOfBaalCult/right.webp`
- [ ] `/assets/npcs/enemies/figurantOfBaalCult/walk.webp`

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/figurantOfBaalCult/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/figurantOfBaalCult/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/figurantOfBaalCult/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/figurantOfBaalCult/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/figurantOfBaalCult/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/figurantOfBaalCult/meleeAttack.webp` — golpe corpo a corpo / contra-ataque em batalha; hoje cai em `default.webp` ou `walk.webp`

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/figurantOfBaalCult/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/figurantOfBaalCult/defeat.mp3` — fala no fim da luta (#216)
