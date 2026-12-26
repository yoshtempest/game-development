# Tim (`tim`)

## Sprites

- [ ] `/assets/npcs/ally/tim/default.webp`
- [ ] `/assets/npcs/ally/tim/walk.webp`

## Reações e fim da luta

- [ ] `/assets/npcs/ally/tim/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/ally/tim/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/ally/tim/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/ally/tim/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/ally/tim/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/ally/tim/meleeAttack.webp` — golpe corpo a corpo / contra-ataque em batalha; hoje cai em `default.webp` ou `walk.webp`

## Pedidas em issues

- [ ] Imagens das habilidades dele (#291)

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/tim/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/tim/defeat.mp3` — fala no fim da luta (#216)
