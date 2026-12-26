# Artur (`srGuaxinim`)

## Sprites

- [ ] `/assets/player/srGuaxinim/specialBackground.webp` — fundo da abertura do especial

## Batalha

- [ ] `/assets/player/srGuaxinim/inFight/idle/idle3.webp` — emote, modelo `natsuki/inFight/idle/idle2.webp`, 602×458 (#383)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/player/srGuaxinim/default.webp` — sprite padrão/fallback do personagem
- [ ] `/assets/player/srGuaxinim/faceFront.webp` — rosto frontal (#280)
- [ ] `/assets/player/srGuaxinim/expressions/angry.webp` — expressão de diálogo (`angry`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/srGuaxinim/expressions/angryFront.webp` — expressão de diálogo (`angryFront`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/srGuaxinim/expressions/crossArms.webp` — expressão de diálogo (`crossArms`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/srGuaxinim/expressions/desperate.webp` — expressão de diálogo (`desperate`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/srGuaxinim/expressions/disgust.webp` — expressão de diálogo (`disgust`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/srGuaxinim/expressions/good.webp` — expressão de diálogo (`good`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/srGuaxinim/expressions/happy.webp` — expressão de diálogo (`happy`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/srGuaxinim/expressions/hungry.webp` — expressão de diálogo (`hungry`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/srGuaxinim/expressions/ops.webp` — expressão de diálogo (`ops`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/srGuaxinim/expressions/defeat.webp` — expressão de derrota no fim da luta; hoje cai no sprite normal em `useBattleSprite`
- [ ] `/assets/player/srGuaxinim/expressions/rascal.webp` — expressão de diálogo (`rascal`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/srGuaxinim/expressions/special.webp` — expressão de diálogo (`special`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/srGuaxinim/expressions/talking.webp` — expressão de diálogo (`talking`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/srGuaxinim/expressions/why.webp` — expressão de diálogo (`why`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/srGuaxinim/expressions/x1.webp` — expressão de diálogo (`x1`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/srGuaxinim/movement/waiting.webp` — esperando parado; hoje usa animação CSS `WAITING_MOTION` sobre o sprite parado (#663)
- [ ] `/assets/player/srGuaxinim/movement/withMount/up.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/srGuaxinim/movement/withMount/down.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/srGuaxinim/movement/withMount/right.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/srGuaxinim/movement/withMount/movingUp.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/srGuaxinim/movement/withMount/movingDown.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/srGuaxinim/movement/withMount/movingRight.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/srGuaxinim/inFight/energy/one.webp` — quadro 1 de energia carregando (`ENERGY_FRAMES`); hoje usa partículas CSS (#739)
- [ ] `/assets/player/srGuaxinim/inFight/energy/two.webp` — quadro 2 de energia carregando (`ENERGY_FRAMES`); hoje usa partículas CSS (#739)
- [ ] `/assets/player/srGuaxinim/inFight/movement/preWalk.webp` — início da caminhada em batalha; hoje cai em `walk.webp` — batalha
- [ ] `/assets/player/srGuaxinim/inFight/movement/dash.webp` — dash em batalha; hoje reutiliza `run.webp` em `resolveBattleSprite` — batalha
- [ ] `/assets/player/srGuaxinim/inFight/jump/preJump.webp` — preparo do pulo em batalha; hoje cai em `jump.webp` — batalha
- [ ] `/assets/player/srGuaxinim/inFight/attacks/preAttack.webp` — preparo do golpe básico em batalha — batalha
- [ ] `/assets/player/srGuaxinim/inFight/attacks/crit.webp` — golpe crítico em batalha — batalha
- [ ] `/assets/player/srGuaxinim/inFight/attacks/fallingAttack.webp` — ataque caindo no ar em batalha; hoje cai em fallback — batalha
- [ ] `/assets/player/srGuaxinim/inFight/attacks/attack1.webp` — golpe 1 do combo básico; hoje cai em `attack.webp` via `missingComboSprites` (#376, #380) — batalha
- [ ] `/assets/player/srGuaxinim/inFight/attacks/attack2.webp` — golpe 2 do combo básico; hoje cai em `attack.webp` via `missingComboSprites` (#376, #380) — batalha
- [ ] `/assets/player/srGuaxinim/inFight/attacks/attack3.webp` — golpe 3 do combo básico; hoje cai em `attack.webp` via `missingComboSprites` (#376, #380) — batalha
- [ ] `/assets/player/srGuaxinim/inFight/stun.webp` — atordoado em batalha — batalha
- [ ] `/assets/player/srGuaxinim/inFight/fallen.webp` — caído em batalha — batalha
- [ ] `/assets/player/srGuaxinim/inFight/charging.webp` — carregando energia em batalha — batalha

## Pedidas em issues

- [ ] Dano: caindo, caído, levantando, soco na barriga e as outras poses listadas na issue (#464)
- [ ] Ataque agachado (#72)
- [ ] Animação da BattleIntro; hoje é imagem estática (#323)
- [ ] `FaceFront`, `imageFace` e imagens de movimento que faltarem (#280, #101)
- [ ] Imagens das habilidades (#287)
- [ ] Conferir as imagens que ficam pequenas por causa da largura (#419)
- [ ] Empurrando a parede da arena (#325)
- [ ] Três formas de ataque básico: `attack1`, `attack2` e `attack3.webp` ao lado do `attack.webp` (#376, #380)

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/player/characters/srGuaxinim/select.mp3` — fala ao selecionar o personagem (#54)

Depois de criar o emote (`idle2` e `idle3`), registre o personagem em `EMOTE_CHARACTERS`, `src/data/characters/emotes.ts`.
