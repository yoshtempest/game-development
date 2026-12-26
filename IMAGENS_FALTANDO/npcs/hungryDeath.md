# Morto de Fome (`hungryDeath`)

## Como pet

- [ ] `/assets/npcs/pets/hungryDeath/unlockment.webp` — arte do modal de desbloqueio; sem ela usa `default.webp` (#480)
- [ ] `/assets/npcs/pets/hungryDeath/follow/down.webp` — seguindo o jogador; a esquerda é a direita espelhada (#513)
- [ ] `/assets/npcs/pets/hungryDeath/follow/movingDown.webp` — seguindo o jogador; a esquerda é a direita espelhada (#513)
- [ ] `/assets/npcs/pets/hungryDeath/follow/right.webp` — seguindo o jogador; a esquerda é a direita espelhada (#513)
- [ ] `/assets/npcs/pets/hungryDeath/follow/movingRight.webp` — seguindo o jogador; a esquerda é a direita espelhada (#513)
- [ ] `/assets/npcs/pets/hungryDeath/follow/up.webp` — seguindo o jogador; a esquerda é a direita espelhada (#513)
- [ ] `/assets/npcs/pets/hungryDeath/follow/movingUp.webp` — seguindo o jogador; a esquerda é a direita espelhada (#513)

## Reações e fim da luta

- [ ] `/assets/npcs/pets/hungryDeath/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/pets/hungryDeath/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/pets/hungryDeath/idle.webp` — parado em batalha (preparo/guarda); hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/pets/hungryDeath/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/pets/hungryDeath/run.webp` — estado `run` emitido pelo ataque; hoje cai no fallback `default.webp`/`walk.webp`
- [ ] `/assets/npcs/pets/hungryDeath/smell.webp` — estado `smell` emitido pelo ataque; hoje cai no fallback `default.webp`/`walk.webp`
- [ ] `/assets/npcs/pets/hungryDeath/yelling.webp` — estado `yelling` emitido pelo ataque; hoje cai no fallback `default.webp`/`walk.webp`
- [ ] `/assets/npcs/pets/hungryDeath/alfa/block.webp` — forma alfa (`block`); hoje cai no fallback
- [ ] `/assets/npcs/pets/hungryDeath/alfa/meleeAttack.webp` — forma alfa (`meleeAttack`); hoje cai no fallback
- [ ] `/assets/npcs/pets/hungryDeath/alfa/get.webp` — forma alfa (`get`); hoje cai no fallback
- [ ] `/assets/npcs/pets/hungryDeath/alfa/pushed.webp` — forma alfa (`pushed`); hoje cai no fallback
- [ ] `/assets/npcs/pets/hungryDeath/default-1.webp` — estágio 1★ no menu de pets (`petImagePath`); hoje cai em `default.webp`
- [ ] `/assets/npcs/pets/hungryDeath/default-2.webp` — estágio 2★ no menu de pets (`petImagePath`); hoje cai em `default.webp`
- [ ] `/assets/npcs/pets/hungryDeath/default-3.webp` — estágio 3★ no menu de pets (`petImagePath`); hoje cai em `default.webp`
- [ ] `/assets/npcs/pets/hungryDeath/default-4.webp` — estágio 4★ no menu de pets (`petImagePath`); hoje cai em `default.webp`
- [ ] `/assets/npcs/pets/hungryDeath/default-5.webp` — estágio 5★ no menu de pets (`petImagePath`); hoje cai em `default.webp`

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/hungryDeath/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/hungryDeath/defeat.mp3` — fala no fim da luta (#216)
