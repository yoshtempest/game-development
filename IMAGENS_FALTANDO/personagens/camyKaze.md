# Camilly (`camyKaze`)

## Sprites

- [ ] `/assets/player/camyKaze/specialBackground.webp` — fundo da abertura do especial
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
| Aquos | Bolha de Água | `waterBubble` | 1:1 |
| Aquos | Tsunami | `mageTsunami` | 1:1 |
| Aquos | Jato d'Água | `waterJet` | 1:1 |
| Raikou | Eletrizar | `electrify` | 1:1 (clarão em volta do mago) |
| Raikou | Disparos Elétricos | `electricShots` | 1:1 |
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

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/player/camyKaze/default.webp` — sprite padrão/fallback do personagem
- [ ] `/assets/player/camyKaze/faceFront.webp` — rosto frontal (#280)
- [ ] `/assets/player/camyKaze/expressions/angry.webp` — expressão de diálogo (`angry`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/camyKaze/expressions/angryFront.webp` — expressão de diálogo (`angryFront`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/camyKaze/expressions/desperate.webp` — expressão de diálogo (`desperate`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/camyKaze/expressions/disgust.webp` — expressão de diálogo (`disgust`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/camyKaze/expressions/good.webp` — expressão de diálogo (`good`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/camyKaze/expressions/happy.webp` — expressão de diálogo (`happy`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/camyKaze/expressions/hungry.webp` — expressão de diálogo (`hungry`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/camyKaze/expressions/ops.webp` — expressão de diálogo (`ops`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/camyKaze/expressions/victory.webp` — expressão de vitória no fim da luta; hoje cai no sprite normal em `useBattleSprite`
- [ ] `/assets/player/camyKaze/expressions/defeat.webp` — expressão de derrota no fim da luta; hoje cai no sprite normal em `useBattleSprite`
- [ ] `/assets/player/camyKaze/expressions/rascal.webp` — expressão de diálogo (`rascal`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/camyKaze/expressions/special.webp` — expressão de diálogo (`special`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/camyKaze/expressions/talking.webp` — expressão de diálogo (`talking`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/camyKaze/expressions/why.webp` — expressão de diálogo (`why`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/camyKaze/expressions/x1.webp` — expressão de diálogo (`x1`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/camyKaze/movement/waiting.webp` — esperando parado; hoje usa animação CSS `WAITING_MOTION` sobre o sprite parado (#663)
- [ ] `/assets/player/camyKaze/movement/withMount/up.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/camyKaze/movement/withMount/down.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/camyKaze/movement/withMount/right.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/camyKaze/movement/withMount/movingUp.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/camyKaze/movement/withMount/movingDown.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/camyKaze/movement/withMount/movingRight.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/camyKaze/inFight/energy/one.webp` — quadro 1 de energia carregando (`ENERGY_FRAMES`); hoje usa partículas CSS (#739)
- [ ] `/assets/player/camyKaze/inFight/energy/two.webp` — quadro 2 de energia carregando (`ENERGY_FRAMES`); hoje usa partículas CSS (#739)
- [ ] `/assets/player/camyKaze/inFight/movement/preWalk.webp` — início da caminhada em batalha; hoje cai em `walk.webp` — batalha
- [ ] `/assets/player/camyKaze/inFight/movement/preRun.webp` — início da corrida em batalha; hoje cai em `run.webp` — batalha
- [ ] `/assets/player/camyKaze/inFight/movement/dash.webp` — dash em batalha; hoje reutiliza `run.webp` em `resolveBattleSprite` — batalha
- [ ] `/assets/player/camyKaze/inFight/jump/preJump.webp` — preparo do pulo em batalha; hoje cai em `jump.webp` — batalha
- [ ] `/assets/player/camyKaze/inFight/attacks/preAttack.webp` — preparo do golpe básico em batalha — batalha
- [ ] `/assets/player/camyKaze/inFight/attacks/crit.webp` — golpe crítico em batalha — batalha
- [ ] `/assets/player/camyKaze/inFight/attacks/blockAttack.webp` — ataque após bloqueio em batalha; hoje cai em fallback — batalha
- [ ] `/assets/player/camyKaze/inFight/attacks/fallingAttack.webp` — ataque caindo no ar em batalha; hoje cai em fallback — batalha
- [ ] `/assets/player/camyKaze/inFight/blocked.webp` — bloqueando em batalha — batalha
- [ ] `/assets/player/camyKaze/inFight/stun.webp` — atordoado em batalha — batalha
- [ ] `/assets/player/camyKaze/inFight/fallen.webp` — caído em batalha — batalha
- [ ] `/assets/player/camyKaze/inFight/charging.webp` — carregando energia em batalha — batalha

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
