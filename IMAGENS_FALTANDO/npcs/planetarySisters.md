# Irmãs Planetárias (`planetarySisters`)

## Sprites

- [ ] `/assets/npcs/enemies/planetarySisters/right.webp`
- [ ] `/assets/npcs/enemies/planetarySisters/walk.webp`
- [ ] `/assets/npcs/enemies/planetarySisters/idle.webp` — Marquesa (#298)
- [ ] `/assets/npcs/enemies/planetarySisters/meleeAttack.webp` — Marquesa (#298)
- [ ] `/assets/npcs/enemies/planetarySisters/jumping.webp` — Marquesa (#298)
- [ ] `/assets/npcs/enemies/planetarySisters/inJump.webp` — Marquesa (#298)
- [ ] `/assets/npcs/enemies/planetarySisters/jumpAttack.webp` — Marquesa (#298)
- [ ] `/assets/npcs/enemies/planetarySisters/preAttack.webp` — Marquesa (#298)
- [ ] `/assets/npcs/enemies/planetarySisters/attack.webp` — Marquesa (#298)
- [ ] `/assets/npcs/enemies/planetarySisters/fall.webp` — Marquesa (#298)
- [ ] `/assets/npcs/enemies/planetarySisters/startSpin.webp` — Marquesa (#298)
- [ ] `/assets/npcs/enemies/planetarySisters/inSpin.webp` — Marquesa (#298)
- [ ] `/assets/npcs/enemies/planetarySisters/finishSpin.webp` — Marquesa (#298)

## Fase 2: Maria Maria, a fusão

- [ ] `/assets/npcs/enemies/planetarySisters/phase2/idle.webp` — #298
- [ ] `/assets/npcs/enemies/planetarySisters/phase2/preAttack.webp` — #298
- [ ] `/assets/npcs/enemies/planetarySisters/phase2/prePunch.webp` — #298
- [ ] `/assets/npcs/enemies/planetarySisters/phase2/punch.webp` — #298
- [ ] `/assets/npcs/enemies/planetarySisters/phase2/meleeAttack.webp` — #298
- [ ] `/assets/npcs/enemies/planetarySisters/phase2/get.webp` — #298
- [ ] `/assets/npcs/enemies/planetarySisters/phase2/throw.webp` — #298
- [ ] `/assets/npcs/enemies/planetarySisters/phase2/kick.webp` — #298
- [ ] `/assets/npcs/enemies/planetarySisters/phase2/charging.webp` — #298
- [ ] `/assets/npcs/enemies/planetarySisters/phase2/laser.webp` — #298
- [ ] `/assets/npcs/enemies/planetarySisters/phase2/fall.webp` — #298

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/planetarySisters/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/planetarySisters/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/planetarySisters/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/planetarySisters/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/planetarySisters/kick.webp` — estado `kick` emitido pelo ataque; hoje cai no fallback `default.webp`/`walk.webp`
- [ ] `/assets/npcs/enemies/planetarySisters/phase2/walk.webp` — andando na fase 2; hoje cai no fallback
- [ ] `/assets/npcs/enemies/planetarySisters/phase2/block.webp` — bloqueando na fase 2; hoje cai no fallback
- [ ] `/assets/npcs/enemies/planetarySisters/phase2/pitch.webp` — transição para a fase 2 (`pitch`); hoje redirecionado para `phase2/idle.webp` em `getSpritePath`
- [ ] `/assets/npcs/enemies/planetarySisters/phase2/pushed.webp` — empurrado na fase 2 (#244)

## Pedidas em issues

- [ ] Imagens das habilidades dele (#291)

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/planetarySisters/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/planetarySisters/defeat.mp3` — fala no fim da luta (#216)
