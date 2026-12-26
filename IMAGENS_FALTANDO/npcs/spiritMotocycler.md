# Motoqueiro Fantasma (`spiritMotocycler`)

## Sprites

- [ ] `/assets/npcs/enemies/spiritMotocycler/default.webp`
- [ ] `/assets/npcs/enemies/spiritMotocycler/right.webp`

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/spiritMotocycler/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/spiritMotocycler/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/spiritMotocycler/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/spiritMotocycler/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/spiritMotocycler/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/spiritMotocycler/meleeAttack.webp` — golpe corpo a corpo / contra-ataque em batalha; hoje cai em `default.webp` ou `walk.webp`

## Pedidas em issues

- [ ] Imagens das habilidades dele (#291)

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/spiritMotocycler/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/spiritMotocycler/defeat.mp3` — fala no fim da luta (#216)
