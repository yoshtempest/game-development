# Emanuel (`ematron`)

## Sprites

- [ ] `/assets/player/ematron/specialBackground.webp` — fundo da abertura do especial
- [ ] `/assets/player/ematron/movement/sitting.webp` — sentado na exploração, modelo `movement/right.webp` (#52)

## Batalha

- [ ] `/assets/player/ematron/inFight/idle/idle2.webp` — emote, modelo `natsuki/inFight/idle/idle2.webp`, 602×458 (#383)
- [ ] `/assets/player/ematron/inFight/idle/idle3.webp` — emote, modelo `natsuki/inFight/idle/idle2.webp`, 602×458 (#383)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/player/ematron/default.webp` — sprite padrão/fallback do personagem
- [ ] `/assets/player/ematron/faceFront.webp` — rosto frontal (#280)
- [ ] `/assets/player/ematron/expressions/angry.webp` — expressão de diálogo (`angry`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/ematron/expressions/angryFront.webp` — expressão de diálogo (`angryFront`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/ematron/expressions/crossArms.webp` — expressão de diálogo (`crossArms`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/ematron/expressions/desperate.webp` — expressão de diálogo (`desperate`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/ematron/expressions/disgust.webp` — expressão de diálogo (`disgust`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/ematron/expressions/good.webp` — expressão de diálogo (`good`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/ematron/expressions/happy.webp` — expressão de diálogo (`happy`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/ematron/expressions/hungry.webp` — expressão de diálogo (`hungry`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/ematron/expressions/ops.webp` — expressão de diálogo (`ops`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/ematron/expressions/rascal.webp` — expressão de diálogo (`rascal`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/ematron/expressions/special.webp` — expressão de diálogo (`special`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/ematron/expressions/talking.webp` — expressão de diálogo (`talking`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/ematron/expressions/why.webp` — expressão de diálogo (`why`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/ematron/expressions/x1.webp` — expressão de diálogo (`x1`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/ematron/movement/waiting.webp` — esperando parado; hoje usa animação CSS `WAITING_MOTION` sobre o sprite parado (#663)
- [ ] `/assets/player/ematron/movement/withMount/up.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/ematron/movement/withMount/down.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/ematron/movement/withMount/right.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/ematron/movement/withMount/movingUp.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/ematron/movement/withMount/movingDown.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/ematron/movement/withMount/movingRight.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/ematron/inFight/energy/one.webp` — quadro 1 de energia carregando (`ENERGY_FRAMES`); hoje usa partículas CSS (#739)
- [ ] `/assets/player/ematron/inFight/energy/two.webp` — quadro 2 de energia carregando (`ENERGY_FRAMES`); hoje usa partículas CSS (#739)
- [ ] `/assets/player/ematron/inFight/movement/preWalk.webp` — início da caminhada em batalha; hoje cai em `walk.webp` — batalha
- [ ] `/assets/player/ematron/inFight/movement/dash.webp` — dash em batalha; hoje reutiliza `run.webp` em `resolveBattleSprite` — batalha
- [ ] `/assets/player/ematron/inFight/jump/preJump.webp` — preparo do pulo em batalha; hoje cai em `jump.webp` — batalha
- [ ] `/assets/player/ematron/inFight/attacks/crit.webp` — golpe crítico em batalha — batalha
- [ ] `/assets/player/ematron/inFight/attacks/blockAttack.webp` — ataque após bloqueio em batalha; hoje cai em fallback — batalha
- [ ] `/assets/player/ematron/inFight/attacks/fallingAttack.webp` — ataque caindo no ar em batalha; hoje cai em fallback — batalha
- [ ] `/assets/player/ematron/inFight/attacks/attack1.webp` — golpe 1 do combo básico; hoje cai em `attack.webp` via `missingComboSprites` (#376, #380) — batalha
- [ ] `/assets/player/ematron/inFight/attacks/attack2.webp` — golpe 2 do combo básico; hoje cai em `attack.webp` via `missingComboSprites` (#376, #380) — batalha
- [ ] `/assets/player/ematron/inFight/attacks/attack3.webp` — golpe 3 do combo básico; hoje cai em `attack.webp` via `missingComboSprites` (#376, #380) — batalha
- [ ] `/assets/player/ematron/inFight/stun.webp` — atordoado em batalha — batalha
- [ ] `/assets/player/ematron/inFight/fallen.webp` — caído em batalha — batalha
- [ ] `/assets/player/ematron/inFight/charging.webp` — carregando energia em batalha — batalha
- [ ] `/assets/player/ematron/inFight/habilities/genkiDama/rising.webp` — subida da Genki Dama (`genkiDamaRising`); hoje reutiliza `inFight/jump/falling.webp`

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

- [ ] `/assets/songs/soundEffects/player/characters/ematron/select.mp3` — fala ao selecionar o personagem (#54)

Depois de criar o emote (`idle2` e `idle3`), registre o personagem em `EMOTE_CHARACTERS`, `src/data/characters/emotes.ts`.
