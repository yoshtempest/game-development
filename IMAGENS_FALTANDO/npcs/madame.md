# Madame (`madame`)

## Sprites

- [ ] `/assets/npcs/pets/madame/face.webp`
- [ ] `/assets/npcs/pets/madame/right.webp`
- [ ] `/assets/npcs/pets/madame/walk.webp`

## Como pet

- [ ] `/assets/npcs/pets/madame/unlockment.webp` — arte do modal de desbloqueio; sem ela usa `default.webp` (#480)
- [ ] `/assets/npcs/pets/madame/follow/down.webp` — seguindo o jogador; a esquerda é a direita espelhada (#513)
- [ ] `/assets/npcs/pets/madame/follow/movingDown.webp` — seguindo o jogador; a esquerda é a direita espelhada (#513)
- [ ] `/assets/npcs/pets/madame/follow/right.webp` — seguindo o jogador; a esquerda é a direita espelhada (#513)
- [ ] `/assets/npcs/pets/madame/follow/movingRight.webp` — seguindo o jogador; a esquerda é a direita espelhada (#513)
- [ ] `/assets/npcs/pets/madame/follow/up.webp` — seguindo o jogador; a esquerda é a direita espelhada (#513)
- [ ] `/assets/npcs/pets/madame/follow/movingUp.webp` — seguindo o jogador; a esquerda é a direita espelhada (#513)

## Reações e fim da luta

- [ ] `/assets/npcs/pets/madame/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/pets/madame/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/pets/madame/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/pets/madame/default-1.webp` — estágio 1★ no menu de pets (`petImagePath`); hoje cai em `default.webp`
- [ ] `/assets/npcs/pets/madame/default-2.webp` — estágio 2★ no menu de pets (`petImagePath`); hoje cai em `default.webp`
- [ ] `/assets/npcs/pets/madame/default-3.webp` — estágio 3★ no menu de pets (`petImagePath`); hoje cai em `default.webp`
- [ ] `/assets/npcs/pets/madame/default-4.webp` — estágio 4★ no menu de pets (`petImagePath`); hoje cai em `default.webp`
- [ ] `/assets/npcs/pets/madame/default-5.webp` — estágio 5★ no menu de pets (`petImagePath`); hoje cai em `default.webp`
- [ ] `/assets/npcs/pets/madame/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/pets/madame/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/pets/madame/meleeAttack.webp` — golpe corpo a corpo / contra-ataque em batalha; hoje cai em `default.webp` ou `walk.webp`

## Pedidas em issues

- [ ] Imagens das habilidades dele (#291)

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/madame/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/madame/defeat.mp3` — fala no fim da luta (#216)
