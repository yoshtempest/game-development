# Rei Faminto (`hungryKing`)

## Sprites

- [ ] `/assets/npcs/pets/hungryKing/right.webp`

## Como pet

- [ ] `/assets/npcs/pets/hungryKing/unlockment.webp` — arte do modal de desbloqueio; sem ela usa `default.webp` (#480)
- [ ] `/assets/npcs/pets/hungryKing/follow/down.webp` — seguindo o jogador; a esquerda é a direita espelhada (#513)
- [ ] `/assets/npcs/pets/hungryKing/follow/movingDown.webp` — seguindo o jogador; a esquerda é a direita espelhada (#513)
- [ ] `/assets/npcs/pets/hungryKing/follow/right.webp` — seguindo o jogador; a esquerda é a direita espelhada (#513)
- [ ] `/assets/npcs/pets/hungryKing/follow/movingRight.webp` — seguindo o jogador; a esquerda é a direita espelhada (#513)
- [ ] `/assets/npcs/pets/hungryKing/follow/up.webp` — seguindo o jogador; a esquerda é a direita espelhada (#513)
- [ ] `/assets/npcs/pets/hungryKing/follow/movingUp.webp` — seguindo o jogador; a esquerda é a direita espelhada (#513)

## Reações e fim da luta

- [ ] `/assets/npcs/pets/hungryKing/pushed.webp` — empurrado; depois registre em `NPC_PUSHED_SPRITES`, `src/data/npc/pushedSprites.ts` (#244)
- [ ] `/assets/npcs/pets/hungryKing/victory.webp` — venceu; depois registre em `src/data/npc/outroSprites.ts` (#450)
- [ ] `/assets/npcs/pets/hungryKing/defeat.webp` — perdeu; depois registre em `src/data/npc/outroSprites.ts` (#450)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/npcs/pets/hungryKing/default-1.webp` — estágio 1★ no menu de pets (`petImagePath`); hoje cai em `default.webp`
- [ ] `/assets/npcs/pets/hungryKing/default-2.webp` — estágio 2★ no menu de pets (`petImagePath`); hoje cai em `default.webp`
- [ ] `/assets/npcs/pets/hungryKing/default-3.webp` — estágio 3★ no menu de pets (`petImagePath`); hoje cai em `default.webp`
- [ ] `/assets/npcs/pets/hungryKing/default-4.webp` — estágio 4★ no menu de pets (`petImagePath`); hoje cai em `default.webp`
- [ ] `/assets/npcs/pets/hungryKing/default-5.webp` — estágio 5★ no menu de pets (`petImagePath`); hoje cai em `default.webp`
- [ ] `/assets/npcs/pets/hungryKing/block.webp` — bloqueando em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/pets/hungryKing/meleeAttack.webp` — golpe corpo a corpo / contra-ataque em batalha; hoje cai em `default.webp` ou `walk.webp`
- [ ] `/assets/npcs/pets/hungryKing/pitch.webp` — transição de fase (`pitch`); hoje redirecionado para `invoking.webp` em `getSpritePath`

## Pedidas em issues

- [ ] Imagens das habilidades dele (#291)

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/npc/hungryKing/victory.mp3` — fala no fim da luta (#216)
- [ ] `/assets/songs/soundEffects/npc/hungryKing/defeat.mp3` — fala no fim da luta (#216)
