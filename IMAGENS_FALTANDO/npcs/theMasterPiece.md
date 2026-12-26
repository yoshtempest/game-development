# A obra-prima (`theMasterPiece`)

## Sprites

- [ ] `/assets/npcs/enemies/theMasterPiece/default.webp` — boneco parado
- [ ] `/assets/npcs/enemies/theMasterPiece/face.webp` — rosto: HUD, carta e replay (#497)

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/theMasterPiece/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/theMasterPiece/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/theMasterPiece/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/theMasterPiece/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/theMasterPiece/walk.webp` — andando em batalha; hoje cai em `default.webp`
- [ ] `/assets/npcs/enemies/theMasterPiece/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/theMasterPiece/meleeAttack.webp` — golpe corpo a corpo / contra-ataque em batalha; hoje cai em `default.webp` ou `walk.webp`

## Pedidas em issues

- [ ] Imagens das habilidades dele (#291)

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/theMasterPiece/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/theMasterPiece/defeat.mp3` — fala no fim da luta (#216)
