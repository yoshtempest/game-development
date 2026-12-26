# O primeiro pesadelo (`theFirstNightmare`)

## Sprites

- [ ] `/assets/npcs/enemies/theFirstNightmare/default.webp` — boneco parado
- [ ] `/assets/npcs/enemies/theFirstNightmare/face.webp` — rosto: HUD, carta e replay (#497)

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/theFirstNightmare/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/theFirstNightmare/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/theFirstNightmare/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/theFirstNightmare/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/theFirstNightmare/walk.webp` — andando em batalha; hoje cai em `default.webp`
- [ ] `/assets/npcs/enemies/theFirstNightmare/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/theFirstNightmare/meleeAttack.webp` — golpe corpo a corpo / contra-ataque em batalha; hoje cai em `default.webp` ou `walk.webp`

## Pedidas em issues

- [ ] Imagens das habilidades dele (#291)

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/theFirstNightmare/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/theFirstNightmare/defeat.mp3` — fala no fim da luta (#216)
