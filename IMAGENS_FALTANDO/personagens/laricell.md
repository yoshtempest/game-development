# Larissa (`laricell`)

## Sprites

- [ ] `/assets/player/laricell/specialBackground.webp` — fundo da abertura do especial
- [ ] `/assets/player/laricell/movement/sitting.webp` — sentado na exploração, modelo `movement/right.webp` (#52)

## Batalha

- [ ] `/assets/player/laricell/inFight/idle/idle2.webp` — emote, modelo `natsuki/inFight/idle/idle2.webp`, 602×458 (#383)
- [ ] `/assets/player/laricell/inFight/idle/idle3.webp` — emote, modelo `natsuki/inFight/idle/idle2.webp`, 602×458 (#383)
- [ ] `/assets/player/laricell/inFight/attacks/attack1.webp` — golpe 1 do combo básico, modelo `attack.webp` (#376, #380)
- [ ] `/assets/player/laricell/inFight/attacks/attack2.webp` — golpe 2 do combo básico, modelo `attack.webp` (#376, #380)
- [ ] `/assets/player/laricell/inFight/attacks/attack3.webp` — golpe 3 do combo básico, modelo `attack.webp` (#376, #380)
- [ ] `/assets/player/laricell/inFight/habilities/vampireBite/bite.webp` — ~120×120 (#517)
- [ ] Sprites da Forma Vampira (#517)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/player/laricell/default.webp` — sprite padrão/fallback do personagem
- [ ] `/assets/player/laricell/expressions/angry.webp` — expressão de diálogo (`angry`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/laricell/expressions/angryFront.webp` — expressão de diálogo (`angryFront`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/laricell/expressions/crossArms.webp` — expressão de diálogo (`crossArms`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/laricell/expressions/desperate.webp` — expressão de diálogo (`desperate`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/laricell/expressions/disgust.webp` — expressão de diálogo (`disgust`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/laricell/expressions/good.webp` — expressão de diálogo (`good`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/laricell/expressions/happy.webp` — expressão de diálogo (`happy`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/laricell/expressions/hungry.webp` — expressão de diálogo (`hungry`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/laricell/expressions/ops.webp` — expressão de diálogo (`ops`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/laricell/expressions/defeat.webp` — expressão de derrota no fim da luta; hoje cai no sprite normal em `useBattleSprite`
- [ ] `/assets/player/laricell/expressions/rascal.webp` — expressão de diálogo (`rascal`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/laricell/expressions/special.webp` — expressão de diálogo (`special`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/laricell/expressions/talking.webp` — expressão de diálogo (`talking`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/laricell/expressions/why.webp` — expressão de diálogo (`why`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/laricell/expressions/x1.webp` — expressão de diálogo (`x1`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/laricell/movement/waiting.webp` — esperando parado; hoje usa animação CSS `WAITING_MOTION` sobre o sprite parado (#663)
- [ ] `/assets/player/laricell/movement/withMount/up.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/laricell/movement/withMount/down.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/laricell/movement/withMount/right.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/laricell/movement/withMount/movingUp.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/laricell/movement/withMount/movingDown.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/laricell/movement/withMount/movingRight.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/laricell/inFight/energy/one.webp` — quadro 1 de energia carregando (`ENERGY_FRAMES`); hoje usa partículas CSS (#739)
- [ ] `/assets/player/laricell/inFight/energy/two.webp` — quadro 2 de energia carregando (`ENERGY_FRAMES`); hoje usa partículas CSS (#739)
- [ ] `/assets/player/laricell/inFight/movement/preWalk.webp` — início da caminhada em batalha; hoje cai em `walk.webp` — batalha
- [ ] `/assets/player/laricell/inFight/movement/preRun.webp` — início da corrida em batalha; hoje cai em `run.webp` — batalha
- [ ] `/assets/player/laricell/inFight/movement/dash.webp` — dash em batalha; hoje reutiliza `run.webp` em `resolveBattleSprite` — batalha
- [ ] `/assets/player/laricell/inFight/movement/walkCrounched.webp` — andando agachado em batalha — batalha
- [ ] `/assets/player/laricell/inFight/jump/jump.webp` — pulando em batalha — batalha
- [ ] `/assets/player/laricell/inFight/jump/preJump.webp` — preparo do pulo em batalha; hoje cai em `jump.webp` — batalha
- [ ] `/assets/player/laricell/inFight/jump/falling.webp` — caindo em batalha — batalha
- [ ] `/assets/player/laricell/inFight/attacks/crit.webp` — golpe crítico em batalha — batalha
- [ ] `/assets/player/laricell/inFight/attacks/blockAttack.webp` — ataque após bloqueio em batalha; hoje cai em fallback — batalha
- [ ] `/assets/player/laricell/inFight/attacks/fallingAttack.webp` — ataque caindo no ar em batalha; hoje cai em fallback — batalha
- [ ] `/assets/player/laricell/inFight/blocked.webp` — bloqueando em batalha — batalha
- [ ] `/assets/player/laricell/inFight/stun.webp` — atordoado em batalha — batalha
- [ ] `/assets/player/laricell/inFight/fallen.webp` — caído em batalha — batalha
- [ ] `/assets/player/laricell/inFight/charging.webp` — carregando energia em batalha — batalha

## Pedidas em issues

- [ ] Dano: caindo, caído, levantando, soco na barriga e as outras poses listadas na issue (#464)
- [ ] Ataque agachado (#72)
- [ ] Animação da BattleIntro; hoje é imagem estática (#323)
- [ ] `FaceFront`, `imageFace` e imagens de movimento que faltarem (#280, #101)
- [ ] Imagens das habilidades (#287)
- [ ] Conferir as imagens que ficam pequenas por causa da largura (#419)
- [ ] Empurrando a parede da arena (#325)
- [ ] Estilo Vladimir: roupa vermelha e manto (#367)

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/player/characters/laricell/select.mp3` — fala ao selecionar o personagem (#54)
- [ ] `/assets/songs/soundEffects/player/characters/laricell/defeat.mp3` — fala no fim da luta; sem ela usa a do srGuaxinim (#216)

Depois de criar o emote (`idle2` e `idle3`), registre o personagem em `EMOTE_CHARACTERS`, `src/data/characters/emotes.ts`.
