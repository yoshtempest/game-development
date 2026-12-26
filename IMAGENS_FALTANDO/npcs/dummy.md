# Boneco de Treino (`dummy`)

## Sprites

- [ ] `/assets/npcs/enemies/dummy/default.webp`
- [ ] `/assets/npcs/enemies/dummy/walk.webp`

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/dummy/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/dummy/meleeAttack.webp` — golpe corpo a corpo / contra-ataque em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/dummy/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/dummy/victory.webp` — venceu; depois registre em `NPC_OUTRO_SPRITES`, `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/dummy/defeat.webp` — perdeu; depois registre em `NPC_OUTRO_SPRITES`, `src/data/npc/outroSprites.ts` (#450)
