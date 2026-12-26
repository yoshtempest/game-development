# Mayra (`yra`)

## Sprites

- [ ] `/assets/player/yra/specialBackground.webp` — fundo da abertura do especial
- [ ] `/assets/player/yra/expressions/defeat.webp`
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

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/player/yra/default.webp` — sprite padrão/fallback do personagem
- [ ] `/assets/player/yra/expressions/angry.webp` — expressão de diálogo (`angry`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/yra/expressions/angryFront.webp` — expressão de diálogo (`angryFront`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/yra/expressions/crossArms.webp` — expressão de diálogo (`crossArms`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/yra/expressions/desperate.webp` — expressão de diálogo (`desperate`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/yra/expressions/disgust.webp` — expressão de diálogo (`disgust`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/yra/expressions/good.webp` — expressão de diálogo (`good`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/yra/expressions/happy.webp` — expressão de diálogo (`happy`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/yra/expressions/hungry.webp` — expressão de diálogo (`hungry`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/yra/expressions/ops.webp` — expressão de diálogo (`ops`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/yra/expressions/victory.webp` — expressão de vitória no fim da luta; hoje cai no sprite normal em `useBattleSprite`
- [ ] `/assets/player/yra/expressions/rascal.webp` — expressão de diálogo (`rascal`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/yra/expressions/special.webp` — expressão de diálogo (`special`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/yra/expressions/talking.webp` — expressão de diálogo (`talking`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/yra/expressions/why.webp` — expressão de diálogo (`why`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/yra/expressions/x1.webp` — expressão de diálogo (`x1`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/yra/movement/waiting.webp` — esperando parado; hoje usa animação CSS `WAITING_MOTION` sobre o sprite parado (#663)
- [ ] `/assets/player/yra/movement/withMount/up.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/yra/movement/withMount/down.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/yra/movement/withMount/right.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/yra/movement/withMount/movingUp.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/yra/movement/withMount/movingDown.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/yra/movement/withMount/movingRight.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/yra/inFight/idle/idle2.webp` — frame 2 / emote do idle em batalha (`IDLE_FRAMES` / `EMOTE_CHARACTERS`, #383) — batalha (hoje vários caem em `getYraStandInSprite` / `stamps/mix.webp`)
- [ ] `/assets/player/yra/inFight/idle/idle3.webp` — frame 3 / emote do idle em batalha (`IDLE_FRAMES` / `EMOTE_CHARACTERS`, #383) — batalha (hoje vários caem em `getYraStandInSprite` / `stamps/mix.webp`)
- [ ] `/assets/player/yra/inFight/movement/walk.webp` — andando em batalha — batalha (hoje vários caem em `getYraStandInSprite` / `stamps/mix.webp`)
- [ ] `/assets/player/yra/inFight/movement/preWalk.webp` — início da caminhada em batalha; hoje cai em `walk.webp` — batalha (hoje vários caem em `getYraStandInSprite` / `stamps/mix.webp`)
- [ ] `/assets/player/yra/inFight/movement/run.webp` — correndo em batalha — batalha (hoje vários caem em `getYraStandInSprite` / `stamps/mix.webp`)
- [ ] `/assets/player/yra/inFight/movement/preRun.webp` — início da corrida em batalha; hoje cai em `run.webp` — batalha (hoje vários caem em `getYraStandInSprite` / `stamps/mix.webp`)
- [ ] `/assets/player/yra/inFight/movement/dash.webp` — dash em batalha; hoje reutiliza `run.webp` em `resolveBattleSprite` — batalha (hoje vários caem em `getYraStandInSprite` / `stamps/mix.webp`)
- [ ] `/assets/player/yra/inFight/jump/preJump.webp` — preparo do pulo em batalha; hoje cai em `jump.webp` — batalha (hoje vários caem em `getYraStandInSprite` / `stamps/mix.webp`)
- [ ] `/assets/player/yra/inFight/jump/falling.webp` — caindo em batalha — batalha (hoje vários caem em `getYraStandInSprite` / `stamps/mix.webp`)
- [ ] `/assets/player/yra/inFight/attacks/attack.webp` — golpe básico em batalha — batalha (hoje vários caem em `getYraStandInSprite` / `stamps/mix.webp`)
- [ ] `/assets/player/yra/inFight/attacks/preAttack.webp` — preparo do golpe básico em batalha — batalha (hoje vários caem em `getYraStandInSprite` / `stamps/mix.webp`)
- [ ] `/assets/player/yra/inFight/attacks/crit.webp` — golpe crítico em batalha — batalha (hoje vários caem em `getYraStandInSprite` / `stamps/mix.webp`)
- [ ] `/assets/player/yra/inFight/attacks/blockAttack.webp` — ataque após bloqueio em batalha; hoje cai em fallback — batalha (hoje vários caem em `getYraStandInSprite` / `stamps/mix.webp`)
- [ ] `/assets/player/yra/inFight/attacks/fallingAttack.webp` — ataque caindo no ar em batalha; hoje cai em fallback — batalha (hoje vários caem em `getYraStandInSprite` / `stamps/mix.webp`)
- [ ] `/assets/player/yra/inFight/attacks/attack1.webp` — golpe 1 do combo básico; hoje cai em `attack.webp` via `missingComboSprites` (#376, #380) — batalha (hoje vários caem em `getYraStandInSprite` / `stamps/mix.webp`)
- [ ] `/assets/player/yra/inFight/attacks/attack2.webp` — golpe 2 do combo básico; hoje cai em `attack.webp` via `missingComboSprites` (#376, #380) — batalha (hoje vários caem em `getYraStandInSprite` / `stamps/mix.webp`)
- [ ] `/assets/player/yra/inFight/attacks/attack3.webp` — golpe 3 do combo básico; hoje cai em `attack.webp` via `missingComboSprites` (#376, #380) — batalha (hoje vários caem em `getYraStandInSprite` / `stamps/mix.webp`)
- [ ] `/assets/player/yra/inFight/blocked.webp` — bloqueando em batalha — batalha (hoje vários caem em `getYraStandInSprite` / `stamps/mix.webp`)
- [ ] `/assets/player/yra/inFight/stun.webp` — atordoado em batalha — batalha (hoje vários caem em `getYraStandInSprite` / `stamps/mix.webp`)
- [ ] `/assets/player/yra/inFight/fallen.webp` — caído em batalha — batalha (hoje vários caem em `getYraStandInSprite` / `stamps/mix.webp`)
- [ ] `/assets/player/yra/inFight/charging.webp` — carregando energia em batalha — batalha (hoje vários caem em `getYraStandInSprite` / `stamps/mix.webp`)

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
