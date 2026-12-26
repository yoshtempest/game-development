# O homem mais forte abaixo dos céus (`theStrongestManUnderTheHeavens`)

## Sprites

- [ ] `/assets/npcs/enemies/theStrongestManUnderTheHeavens/default.webp` — boneco parado
- [ ] `/assets/npcs/enemies/theStrongestManUnderTheHeavens/face.webp` — rosto: HUD, carta e replay (#497)

## Reações e fim da luta

- [ ] `/assets/npcs/enemies/theStrongestManUnderTheHeavens/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/enemies/theStrongestManUnderTheHeavens/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/enemies/theStrongestManUnderTheHeavens/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/enemies/theStrongestManUnderTheHeavens/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/theStrongestManUnderTheHeavens/walk.webp` — andando em batalha; hoje cai em `default.webp`
- [ ] `/assets/npcs/enemies/theStrongestManUnderTheHeavens/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/theStrongestManUnderTheHeavens/meleeAttack.webp` — golpe corpo a corpo / contra-ataque em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/enemies/theStrongestManUnderTheHeavens/kick.webp` — estado `kick` emitido pelo ataque; hoje cai no fallback `default.webp`/`walk.webp`
- [ ] `/assets/npcs/enemies/theStrongestManUnderTheHeavens/punch.webp` — estado `punch` emitido pelo ataque; hoje cai no fallback `default.webp`/`walk.webp`

## Pedidas em issues

- [ ] Imagens das habilidades dele (#291)

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/theStrongestManUnderTheHeavens/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/theStrongestManUnderTheHeavens/defeat.mp3` — fala no fim da luta (#216)
