# Cachorro Faminto (`hungryDog`)

## Sprites

- [ ] `/assets/npcs/enemies/hungryDog/right.webp`
- [ ] `/assets/npcs/enemies/hungryDog/spit.webp` — pose de cuspe, opcional, modelo `hungryDog/alfa/spit.webp` (#282)

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/hungryDog/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/hungryDog/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/hungryDog/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/hungryDog/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/hungryDog/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/hungryDog/meleeAttack.webp` — golpe corpo a corpo / contra-ataque em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/hungryDog/dig.webp` — estado `dig` emitido pelo ataque; hoje cai no fallback `default.webp`/`walk.webp`
- [ ] `/assets/npcs/enemies/hungryDog/entered.webp` — estado `entered` emitido pelo ataque; hoje cai no fallback `default.webp`/`walk.webp`
- [ ] `/assets/npcs/enemies/hungryDog/entering.webp` — estado `entering` emitido pelo ataque; hoje cai no fallback `default.webp`/`walk.webp`
- [ ] `/assets/npcs/enemies/hungryDog/invoking.webp` — estado `invoking` emitido pelo ataque; hoje cai no fallback `default.webp`/`walk.webp`
- [ ] `/assets/npcs/enemies/hungryDog/jumping.webp` — estado `jumping` emitido pelo ataque; hoje cai no fallback `default.webp`/`walk.webp`
- [ ] `/assets/npcs/enemies/hungryDog/alfa/default.webp` — forma alfa (`default`); hoje redirecionado para `alfa/idle.webp` em `ALFA_SPRITE_STATES`
- [ ] `/assets/npcs/enemies/hungryDog/alfa/face.webp` — forma alfa (`face`); hoje redirecionado para `alfa/idle.webp` em `ALFA_SPRITE_STATES`
- [ ] `/assets/npcs/enemies/hungryDog/alfa/hit.webp` — forma alfa (`hit`); hoje redirecionado para `alfa/idle.webp` em `ALFA_SPRITE_STATES`
- [ ] `/assets/npcs/enemies/hungryDog/alfa/block.webp` — forma alfa (`block`); hoje redirecionado para `alfa/idle.webp` em `ALFA_SPRITE_STATES`
- [ ] `/assets/npcs/enemies/hungryDog/alfa/meleeAttack.webp` — forma alfa (`meleeAttack`); hoje redirecionado para `alfa/idle.webp` em `ALFA_SPRITE_STATES`
- [ ] `/assets/npcs/enemies/hungryDog/alfa/attack.webp` — forma alfa (`attack`); hoje redirecionado para `alfa/idle.webp` em `ALFA_SPRITE_STATES`
- [ ] `/assets/npcs/enemies/hungryDog/alfa/preAttack.webp` — forma alfa (`preAttack`); hoje redirecionado para `alfa/idle.webp` em `ALFA_SPRITE_STATES`
- [ ] `/assets/npcs/enemies/hungryDog/alfa/inJump.webp` — forma alfa (`inJump`); hoje redirecionado para `alfa/jump.webp` em `ALFA_SPRITE_STATES`
- [ ] `/assets/npcs/enemies/hungryDog/alfa/jumpAttack.webp` — forma alfa (`jumpAttack`); hoje redirecionado para `alfa/jump.webp` em `ALFA_SPRITE_STATES`
- [ ] `/assets/npcs/enemies/hungryDog/alfa/landing.webp` — forma alfa (`landing`); hoje redirecionado para `alfa/jump.webp` em `ALFA_SPRITE_STATES`
- [ ] `/assets/npcs/enemies/hungryDog/alfa/pushed.webp` — forma alfa (`pushed`); hoje redirecionado para `alfa/idle.webp` em `ALFA_SPRITE_STATES`

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/hungryDog/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/hungryDog/defeat.mp3` — fala no fim da luta (#216)
