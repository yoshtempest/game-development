# Evil Morty (`evilMorty`)

## Fase 1

- [ ] `/assets/npcs/enemies/evilMorty/phase1/idle.webp` — fase 1, modelo `deise/phase2/` (#225)
- [ ] `/assets/npcs/enemies/evilMorty/phase1/run.webp` — fase 1, modelo `deise/phase2/` (#225)
- [ ] `/assets/npcs/enemies/evilMorty/phase1/jump.webp` — fase 1, modelo `deise/phase2/` (#225)
- [ ] `/assets/npcs/enemies/evilMorty/phase1/landing.webp` — fase 1, modelo `deise/phase2/` (#225)
- [ ] `/assets/npcs/enemies/evilMorty/phase1/charging.webp` — fase 1, modelo `deise/phase2/` (#225)
- [ ] `/assets/npcs/enemies/evilMorty/phase1/laser.webp` — fase 1, modelo `deise/phase2/` (#225)
- [ ] `/assets/npcs/enemies/evilMorty/phase1/invoking.webp` — fase 1, modelo `deise/phase2/` (#225)
- [ ] `/assets/npcs/enemies/evilMorty/phase1/airAttack.webp` — fase 1, modelo `deise/phase2/` (#225)
- [ ] `/assets/npcs/enemies/evilMorty/phase1/block.webp` — fase 1, modelo `deise/phase2/` (#225)
- [ ] `/assets/npcs/enemies/evilMorty/phase1/hit.webp` — fase 1, modelo `deise/phase2/` (#225)

## Fase 2

- [ ] `/assets/npcs/enemies/evilMorty/phase2/idle.webp` — fase 2, modelo `deise/phase2/` (#225)
- [ ] `/assets/npcs/enemies/evilMorty/phase2/run.webp` — fase 2, modelo `deise/phase2/` (#225)
- [ ] `/assets/npcs/enemies/evilMorty/phase2/jump.webp` — fase 2, modelo `deise/phase2/` (#225)
- [ ] `/assets/npcs/enemies/evilMorty/phase2/landing.webp` — fase 2, modelo `deise/phase2/` (#225)
- [ ] `/assets/npcs/enemies/evilMorty/phase2/charging.webp` — fase 2, modelo `deise/phase2/` (#225)
- [ ] `/assets/npcs/enemies/evilMorty/phase2/laser.webp` — fase 2, modelo `deise/phase2/` (#225)
- [ ] `/assets/npcs/enemies/evilMorty/phase2/invoking.webp` — fase 2, modelo `deise/phase2/` (#225)
- [ ] `/assets/npcs/enemies/evilMorty/phase2/airAttack.webp` — fase 2, modelo `deise/phase2/` (#225)
- [ ] `/assets/npcs/enemies/evilMorty/phase2/block.webp` — fase 2, modelo `deise/phase2/` (#225)
- [ ] `/assets/npcs/enemies/evilMorty/phase2/hit.webp` — fase 2, modelo `deise/phase2/` (#225)

## Fase 3

- [ ] `/assets/npcs/enemies/evilMorty/phase3/idle.webp` — fase 3, modelo `deise/phase2/` (#225)
- [ ] `/assets/npcs/enemies/evilMorty/phase3/run.webp` — fase 3, modelo `deise/phase2/` (#225)
- [ ] `/assets/npcs/enemies/evilMorty/phase3/jump.webp` — fase 3, modelo `deise/phase2/` (#225)
- [ ] `/assets/npcs/enemies/evilMorty/phase3/landing.webp` — fase 3, modelo `deise/phase2/` (#225)
- [ ] `/assets/npcs/enemies/evilMorty/phase3/charging.webp` — fase 3, modelo `deise/phase2/` (#225)
- [ ] `/assets/npcs/enemies/evilMorty/phase3/laser.webp` — fase 3, modelo `deise/phase2/` (#225)
- [ ] `/assets/npcs/enemies/evilMorty/phase3/invoking.webp` — fase 3, modelo `deise/phase2/` (#225)
- [ ] `/assets/npcs/enemies/evilMorty/phase3/airAttack.webp` — fase 3, modelo `deise/phase2/` (#225)
- [ ] `/assets/npcs/enemies/evilMorty/phase3/block.webp` — fase 3, modelo `deise/phase2/` (#225)
- [ ] `/assets/npcs/enemies/evilMorty/phase3/hit.webp` — fase 3, modelo `deise/phase2/` (#225)

## Golpes e projéteis

- [ ] `/assets/npcs/projectiles/evilMorty/laserShot.webp` — #225
- [ ] `/assets/npcs/projectiles/evilMorty/rocket.webp` — #225

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/evilMorty/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/evilMorty/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/evilMorty/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/evilMorty/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/evilMorty/walk.webp` — andando em batalha; hoje cai em `default.webp`
- [ ] `/assets/npcs/enemies/evilMorty/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/evilMorty/meleeAttack.webp` — golpe corpo a corpo / contra-ataque em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/evilMorty/phase1/walk.webp` — fase 1 (`walk`); hoje cai no fallback
- [ ] `/assets/npcs/enemies/evilMorty/phase1/meleeAttack.webp` — fase 1 (`meleeAttack`); hoje cai no fallback
- [ ] `/assets/npcs/enemies/evilMorty/phase1/pitch.webp` — transição da fase 1; hoje redirecionado para `idle.webp` em `getSpritePath`
- [ ] `/assets/npcs/enemies/evilMorty/phase1/pushed.webp` — fase 1 (`pushed`); hoje cai no fallback
- [ ] `/assets/npcs/enemies/evilMorty/phase2/walk.webp` — fase 2 (`walk`); hoje cai no fallback
- [ ] `/assets/npcs/enemies/evilMorty/phase2/meleeAttack.webp` — fase 2 (`meleeAttack`); hoje cai no fallback
- [ ] `/assets/npcs/enemies/evilMorty/phase2/pitch.webp` — transição da fase 2; hoje redirecionado para `idle.webp` em `getSpritePath`
- [ ] `/assets/npcs/enemies/evilMorty/phase2/pushed.webp` — fase 2 (`pushed`); hoje cai no fallback
- [ ] `/assets/npcs/enemies/evilMorty/phase3/walk.webp` — fase 3 (`walk`); hoje cai no fallback
- [ ] `/assets/npcs/enemies/evilMorty/phase3/meleeAttack.webp` — fase 3 (`meleeAttack`); hoje cai no fallback
- [ ] `/assets/npcs/enemies/evilMorty/phase3/pitch.webp` — transição da fase 3; hoje redirecionado para `idle.webp` em `getSpritePath`
- [ ] `/assets/npcs/enemies/evilMorty/phase3/pushed.webp` — fase 3 (`pushed`); hoje cai no fallback

## Pedidas em issues

- [ ] Imagens das habilidades dele (#291)

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/evilMorty/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/evilMorty/defeat.mp3` — fala no fim da luta (#216)
