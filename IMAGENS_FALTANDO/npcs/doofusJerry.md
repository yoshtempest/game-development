# Doofus Jerry (`doofusJerry`)

## Sprites

- [ ] `/assets/npcs/enemies/doofusJerry/default.webp` — no gabinete da Cidadela, de Portal Gun na mão
- [ ] `/assets/npcs/enemies/doofusJerry/idle.webp`
- [ ] `/assets/npcs/enemies/doofusJerry/walk.webp`
- [ ] `/assets/npcs/enemies/doofusJerry/attack.webp`
- [ ] `/assets/npcs/enemies/doofusJerry/hit.webp`
- [ ] `/assets/npcs/enemies/doofusJerry/face.webp` — rosto: HUD, carta e replay (#497)

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/doofusJerry/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/doofusJerry/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/doofusJerry/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/doofusJerry/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/doofusJerry/meleeAttack.webp` — golpe corpo a corpo / contra-ataque em batalha; hoje cai em `default.webp` ou `walk.webp`
