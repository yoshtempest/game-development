# Ouroboros (`ouroboros`)

## Sprites

- [ ] `/assets/npcs/enemies/ouroboros/walk.webp`
- [ ] `/assets/npcs/enemies/ouroboros/meleeAttack.webp`
- [ ] `/assets/npcs/ouroboros/default.webp` — boneco parado
- [ ] `/assets/npcs/ouroboros/face.webp` — rosto: HUD, carta e replay (#497)

## Reações e fim da luta

- [ ] `/assets/npcs/ouroboros/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/ouroboros/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/ouroboros/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/ouroboros/face.webp` — rosto no HUD, carta e bestiário; hoje cai no boneco padrão
- [ ] `/assets/npcs/enemies/ouroboros/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/ouroboros/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/ouroboros/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/ouroboros/victory.webp` — venceu; depois registre em `NPC_OUTRO_SPRITES`, `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/ouroboros/defeat.webp` — perdeu; depois registre em `NPC_OUTRO_SPRITES`, `src/data/npc/outroSprites.ts` (#450)

## Pedidas em issues

- [ ] Imagens das habilidades dele (#291)

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/ouroboros/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/ouroboros/defeat.mp3` — fala no fim da luta (#216)
