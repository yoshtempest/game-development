# O cavaleiro negro (`theBlackKnight`)

## Sprites

- [ ] `/assets/npcs/enemies/theBlackKnight/default.webp` — boneco parado
- [ ] `/assets/npcs/enemies/theBlackKnight/face.webp` — rosto: HUD, carta e replay (#497)

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/theBlackKnight/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/theBlackKnight/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/theBlackKnight/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/theBlackKnight/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/theBlackKnight/walk.webp` — andando em batalha; hoje cai em `default.webp`
- [ ] `/assets/npcs/enemies/theBlackKnight/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/theBlackKnight/meleeAttack.webp` — golpe corpo a corpo / contra-ataque em batalha; hoje cai em `default.webp` ou `walk.webp`

## Pedidas em issues

- [ ] Imagens das habilidades dele (#291)

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/theBlackKnight/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/theBlackKnight/defeat.mp3` — fala no fim da luta (#216)
