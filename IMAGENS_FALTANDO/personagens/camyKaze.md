# Camilly (`camyKaze`)

## Sprites

- [ ] `/assets/player/camyKaze/specialBackground.webp` — fundo da abertura do especial
- [ ] `/assets/player/camyKaze/unlockment.webp` — carta de desbloqueio, proporção ~59:86, modelo `srGuaxinim/unlockment.webp` (#143)
- [ ] `/assets/player/camyKaze/movement/sitting.webp` — sentado na exploração, modelo `movement/right.webp` (#52)

## Batalha

- [ ] `/assets/player/camyKaze/inFight/idle/idle2.webp` — emote, modelo `natsuki/inFight/idle/idle2.webp`, 602×458 (#383)
- [ ] `/assets/player/camyKaze/inFight/idle/idle3.webp` — emote, modelo `natsuki/inFight/idle/idle2.webp`, 602×458 (#383)
- [ ] `/assets/player/camyKaze/inFight/attacks/attack1.webp` — golpe 1 do combo básico, modelo `attack.webp` (#376, #380)
- [ ] `/assets/player/camyKaze/inFight/attacks/attack2.webp` — golpe 2 do combo básico, modelo `attack.webp` (#376, #380)
- [ ] `/assets/player/camyKaze/inFight/attacks/attack3.webp` — golpe 3 do combo básico, modelo `attack.webp` (#376, #380)

## Magias (#715, #723 a #728)

As magias são as mesmas da Camy Kaze e do Levi: cada imagem é feita uma vez e serve aos dois.

Tudo já funciona sem as imagens: o botão mostra a cor do elemento e o nome, e a arena desenha uma forma simples em CSS. Quando o arquivo chegar no caminho, ele aparece sozinho.

Para cada magia são duas imagens, com fundo transparente e desenhadas **viradas para a direita**:

- **Arena:** `/assets/player/magic/<id>.webp`
- **Botão:** `/assets/player/magic/icons/<id>.webp` (quadrada, ~256×256)

| Elemento | Magia | `<id>` | Proporção da arte de arena |
| --- | --- | --- | --- |
| Nenhum | Míssil Arcano | `arcaneMissile` | 1:1 |
| Pyrus | Bola de Fogo | `fireball` | 1:1 |
| Pyrus | Ruptura de Fogo | `fireRupture` | 2:1 (brota do chão) |
| Pyrus | Flecha de Fogo | `fireArrow` | 1:1 |
| Pyrus | Espinhos de Fogo | `fireSpikes` | 2:1 (brota do chão) |
| Aquos | Bolha de Água | `waterBubble` | 1:1 |
| Aquos | Tsunami | `mageTsunami` | 1:1 |
| Aquos | Jato d'Água | `waterJet` | 1:1 |
| Raikou | Eletrizar | `electrify` | 1:1 (clarão em volta do mago) |
| Raikou | Disparos Elétricos | `electricShots` | 1:1 |
| Raikou | Trovão | `thunder` | 1:3 (raio do teto ao chão) |
| Darkus | Prisão Sombria | `darkHands` | 5:6 (envolve o inimigo) |
| Darkus | Shadow Ball | `shadowBall` | 1:1 |
| Darkus | Necromancia | `necromancy` | 1:1 (clarão em volta do mago) |
| Darkus | Capturar Alma | `captureSoul` | 1:1 (clarão em volta do mago) |
| Subterra | Arremesso de Pedras | `rockThrow` | 1:1 |
| Subterra | Esfera de Pedra | `stonePrison` | 5:6 (envolve o inimigo) |
| Subterra | Espinhos de Pedra | `stoneSpikes` | 2:1 (brota do chão) |
| Subterra | Armadura de Pedra | `stoneArmor` | 1:1 (clarão em volta do mago) |
| Subterra | Muralha | `stoneWall` | 1:3 |
| Ventus | Passos Rápidos | `swiftSteps` | 1:1 (clarão em volta do mago) |
| Ventus | Empurrão | `gust` | 1:1 (clarão em volta do mago) |
| Ventus | Tornado | `mageTornado` | 1:1 |
| Ventus | Puxão | `windPull` | 1:1 (clarão em volta do mago) |
| Cryo | Espinhos de Gelo | `iceSpikes` | 2:1 (brota do chão) |
| Cryo | Ruptura de Gelo | `iceRupture` | 2:1 (brota do chão) |
| Cryo | Congelar | `absoluteZero` | 5:6 (envolve o inimigo) |
| Haos | Cura | `holyHeal` | só o ícone |
| Haos | Flash | `holyFlash` | 1:1 (clarão em volta do mago) |
| Haos | Esfera de Energia | `energySphere` | 1:1 |
| Natura | Vinhas | `vines` | 5:6 (envolve o inimigo) |
| Natura | Vine Whip | `vineWhip` | 5:3 |
| Natura | Margarida | `daisy` | 1:1 |

Opcional: uma pose de conjurar. Hoje a magia usa `/assets/player/camyKaze/inFight/attacks/attack.webp`.

## Pedidas em issues

- [ ] Dano: caindo, caído, levantando, soco na barriga e as outras poses listadas na issue (#464)
- [ ] Ataque agachado (#72)
- [ ] Animação da BattleIntro; hoje é imagem estática (#323)
- [ ] `FaceFront`, `imageFace` e imagens de movimento que faltarem (#280, #101)
- [ ] Imagens das habilidades (#287)
- [ ] Conferir as imagens que ficam pequenas por causa da largura (#419)
- [ ] Empurrando a parede da arena (#325)

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/player/characters/camyKaze/select.mp3` — fala ao selecionar o personagem (#54)

Depois de criar o emote (`idle2` e `idle3`), registre o personagem em `EMOTE_CHARACTERS`, `src/data/characters/emotes.ts`.
