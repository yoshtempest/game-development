# Muy Macho (`muyMacho`)

## Sprites

- [ ] `/assets/npcs/enemies/muyMacho/face.webp`
- [ ] `/assets/npcs/enemies/muyMacho/right.webp`
- [ ] `/assets/npcs/enemies/muyMacho/walk.webp`

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/muyMacho/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/muyMacho/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/muyMacho/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/muyMacho/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/muyMacho/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/muyMacho/meleeAttack.webp` — golpe corpo a corpo / contra-ataque em batalha; hoje cai em `default.webp` ou `walk.webp`

## Pedidas em issues

- [ ] Imagens das habilidades dele (#291)

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/muyMacho/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/muyMacho/defeat.mp3` — fala no fim da luta (#216)
