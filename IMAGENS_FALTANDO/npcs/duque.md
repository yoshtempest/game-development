# Cachorro de Natsuki (`duque`)

## Sprites

- [ ] `/assets/npcs/pets/duque/face.webp`
- [ ] `/assets/npcs/pets/duque/right.webp`
- [ ] `/assets/npcs/pets/duque/walk.webp`

## Como pet

- [ ] `/assets/npcs/pets/duque/unlockment.webp` — arte do modal de desbloqueio; sem ela usa `default.webp` (#480)
- [ ] `/assets/npcs/pets/duque/follow/down.webp` — seguindo o jogador; a esquerda é a direita espelhada (#513)
- [ ] `/assets/npcs/pets/duque/follow/movingDown.webp` — seguindo o jogador; a esquerda é a direita espelhada (#513)
- [ ] `/assets/npcs/pets/duque/follow/right.webp` — seguindo o jogador; a esquerda é a direita espelhada (#513)
- [ ] `/assets/npcs/pets/duque/follow/movingRight.webp` — seguindo o jogador; a esquerda é a direita espelhada (#513)
- [ ] `/assets/npcs/pets/duque/follow/up.webp` — seguindo o jogador; a esquerda é a direita espelhada (#513)
- [ ] `/assets/npcs/pets/duque/follow/movingUp.webp` — seguindo o jogador; a esquerda é a direita espelhada (#513)

## Reações e fim da luta

- [ ] `/assets/npcs/pets/duque/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/pets/duque/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/pets/duque/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/pets/duque/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/pets/duque/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/pets/duque/meleeAttack.webp` — golpe corpo a corpo / contra-ataque em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/pets/duque/default-1.webp` — estágio 1★ no menu de pets (`petImagePath`); hoje cai em `default.webp`
- [ ] `/assets/npcs/pets/duque/default-2.webp` — estágio 2★ no menu de pets (`petImagePath`); hoje cai em `default.webp`
- [ ] `/assets/npcs/pets/duque/default-3.webp` — estágio 3★ no menu de pets (`petImagePath`); hoje cai em `default.webp`
- [ ] `/assets/npcs/pets/duque/default-4.webp` — estágio 4★ no menu de pets (`petImagePath`); hoje cai em `default.webp`
- [ ] `/assets/npcs/pets/duque/default-5.webp` — estágio 5★ no menu de pets (`petImagePath`); hoje cai em `default.webp`

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/duque/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/duque/defeat.mp3` — fala no fim da luta (#216)
