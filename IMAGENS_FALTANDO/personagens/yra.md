# Mayra (`yra`)

## Sprites

- [ ] `/assets/player/yra/specialBackground.webp` — fundo da abertura do especial
- [ ] `/assets/player/yra/expressions/defeat.webp`
- [ ] `/assets/player/yra/unlockment.webp` — carta de desbloqueio, proporção ~59:86, modelo `srGuaxinim/unlockment.webp` (#143)
- [ ] `/assets/player/yra/movement/sitting.webp` — sentado na exploração, modelo `movement/right.webp` (#52)

## Sprites de luta

Ela ainda não tem sprites de luta fora dos selos. Enquanto o arquivo não existe, o jogo usa uma imagem dela que já existe (coluna "Hoje"); a arte nova aparece sozinha assim que for colocada na pasta. Todas olham para a direita.

| Arquivo em `/assets/player/yra/inFight/` | Hoje |
| --- | --- |
| `idle/idle.webp`, `idle/idleCrounched.webp` | `movement/right.webp` da exploração |
| `movement/walk.webp`, `run.webp`, `walkCrounched.webp` | `movement/movingRight.webp` da exploração (agachada: `right.webp`) |
| `jump/jump.webp`, `jump/falling.webp` | exploração |
| `blocked.webp` | `stamps/preparing.webp` |
| `habilities/hydroPump/beam.webp` (jato horizontal, ~10:1, sem a personagem) | faixa de água em CSS; avisar para ligar a arte no código |

## Batalha

- [ ] `/assets/player/yra/inFight/habilities/stamps/attack1.webp` — golpe 1 do combo básico, ao lado de `mix.webp`, a pose de ataque atual (#376, #380)
- [ ] `/assets/player/yra/inFight/habilities/stamps/attack2.webp` — golpe 2 do combo básico, ao lado de `mix.webp`, a pose de ataque atual (#376, #380)
- [ ] `/assets/player/yra/inFight/habilities/stamps/attack3.webp` — golpe 3 do combo básico, ao lado de `mix.webp`, a pose de ataque atual (#376, #380)

## Pedidas em issues

- [ ] Dano: caindo, caído, levantando, soco na barriga e as outras poses listadas na issue (#464)
- [ ] Ataque agachado (#72)
- [ ] Animação da BattleIntro; hoje é imagem estática (#323)
- [ ] `FaceFront`, `imageFace` e imagens de movimento que faltarem (#280, #101)
- [ ] Imagens das habilidades (#287)
- [ ] Conferir as imagens que ficam pequenas por causa da largura (#419)
- [ ] Empurrando a parede da arena (#325)

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/player/characters/yra/select.mp3` — fala ao selecionar o personagem (#54)
