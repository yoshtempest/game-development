# Marcelo (`marshadow`)

## Sprites

- [ ] `/assets/player/marshadow/specialBackground.webp` — fundo da abertura do especial

## Batalha

- [ ] `/assets/player/marshadow/inFight/vastolordForm/idle/idle2.webp` — emote, modelo `natsuki/inFight/idle/idle2.webp`, 602×458 (#383)
- [ ] `/assets/player/marshadow/inFight/vastolordForm/idle/idle3.webp` — emote, modelo `natsuki/inFight/idle/idle2.webp`, 602×458 (#383)
- [ ] `/assets/player/marshadow/inFight/default/attacks/attack1.webp` — golpe 1 do combo básico, modelo `attack.webp` (#376, #380)
- [ ] `/assets/player/marshadow/inFight/default/attacks/attack2.webp` — golpe 2 do combo básico, modelo `attack.webp` (#376, #380)
- [ ] `/assets/player/marshadow/inFight/default/attacks/attack3.webp` — golpe 3 do combo básico, modelo `attack.webp` (#376, #380)
- [ ] `/assets/player/marshadow/inFight/vastolordForm/attacks/attack1.webp` — golpe 1 do combo básico, modelo `attack.webp` (#376, #380)
- [ ] `/assets/player/marshadow/inFight/vastolordForm/attacks/attack2.webp` — golpe 2 do combo básico, modelo `attack.webp` (#376, #380)
- [ ] `/assets/player/marshadow/inFight/vastolordForm/attacks/attack3.webp` — golpe 3 do combo básico, modelo `attack.webp` (#376, #380)
- [ ] Pasta `/assets/player/marshadow/inFight/default/habilities/bankai/`: `background.webp` (botão) e sprites da forma Bankai, modelo `vastolordForm/`. A troca de sprite ainda não está ligada no código (#424)

## Sprites faltando (com tratamento/fallback no código)

- [ ] `/assets/player/marshadow/default.webp` — sprite padrão/fallback do personagem
- [ ] `/assets/player/marshadow/faceFront.webp` — rosto frontal (#280)
- [ ] `/assets/player/marshadow/expressions/angry.webp` — expressão de diálogo (`angry`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/marshadow/expressions/angryFront.webp` — expressão de diálogo (`angryFront`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/marshadow/expressions/crossArms.webp` — expressão de diálogo (`crossArms`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/marshadow/expressions/desperate.webp` — expressão de diálogo (`desperate`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/marshadow/expressions/disgust.webp` — expressão de diálogo (`disgust`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/marshadow/expressions/good.webp` — expressão de diálogo (`good`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/marshadow/expressions/happy.webp` — expressão de diálogo (`happy`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/marshadow/expressions/hungry.webp` — expressão de diálogo (`hungry`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/marshadow/expressions/ops.webp` — expressão de diálogo (`ops`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/marshadow/expressions/rascal.webp` — expressão de diálogo (`rascal`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/marshadow/expressions/special.webp` — expressão de diálogo (`special`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/marshadow/expressions/talking.webp` — expressão de diálogo (`talking`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/marshadow/expressions/why.webp` — expressão de diálogo (`why`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/marshadow/expressions/x1.webp` — expressão de diálogo (`x1`); hoje cai em `default.webp` no `Talking`
- [ ] `/assets/player/marshadow/movement/waiting.webp` — esperando parado; hoje usa animação CSS `WAITING_MOTION` sobre o sprite parado (#663)
- [ ] `/assets/player/marshadow/movement/withMount/movingUp.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/marshadow/movement/withMount/movingDown.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/marshadow/movement/withMount/movingRight.webp` — montado na exploração; hoje cai no sprite a pé via `missingMountSrc` (#475)
- [ ] `/assets/player/marshadow/inFight/energy/one.webp` — quadro 1 de energia carregando (`ENERGY_FRAMES`); hoje usa partículas CSS (#739)
- [ ] `/assets/player/marshadow/inFight/energy/two.webp` — quadro 2 de energia carregando (`ENERGY_FRAMES`); hoje usa partículas CSS (#739)
- [ ] `/assets/player/marshadow/inFight/default/movement/preWalk.webp` — início da caminhada em batalha; hoje cai em `walk.webp` — forma padrão (`default`)
- [ ] `/assets/player/marshadow/inFight/default/movement/dash.webp` — dash em batalha; hoje reutiliza `run.webp` em `resolveBattleSprite` — forma padrão (`default`)
- [ ] `/assets/player/marshadow/inFight/default/jump/preJump.webp` — preparo do pulo em batalha; hoje cai em `jump.webp` — forma padrão (`default`)
- [ ] `/assets/player/marshadow/inFight/default/attacks/blockAttack.webp` — ataque após bloqueio em batalha; hoje cai em fallback — forma padrão (`default`)
- [ ] `/assets/player/marshadow/inFight/default/attacks/fallingAttack.webp` — ataque caindo no ar em batalha; hoje cai em fallback — forma padrão (`default`)
- [ ] `/assets/player/marshadow/inFight/default/stun.webp` — atordoado em batalha — forma padrão (`default`)
- [ ] `/assets/player/marshadow/inFight/default/charging.webp` — carregando energia em batalha — forma padrão (`default`)
- [ ] `/assets/player/marshadow/inFight/vastolordForm/movement/preWalk.webp` — início da caminhada em batalha; hoje cai em `walk.webp` — Forma Vastolord (hoje vários caem em `idle.webp`/`attack.webp` em `MARSHADOW_VASTOLORD_SPRITES`)
- [ ] `/assets/player/marshadow/inFight/vastolordForm/movement/dash.webp` — dash em batalha; hoje reutiliza `run.webp` em `resolveBattleSprite` — Forma Vastolord (hoje vários caem em `idle.webp`/`attack.webp` em `MARSHADOW_VASTOLORD_SPRITES`)
- [ ] `/assets/player/marshadow/inFight/vastolordForm/jump/preJump.webp` — preparo do pulo em batalha; hoje cai em `jump.webp` — Forma Vastolord (hoje vários caem em `idle.webp`/`attack.webp` em `MARSHADOW_VASTOLORD_SPRITES`)
- [ ] `/assets/player/marshadow/inFight/vastolordForm/jump/falling.webp` — caindo em batalha — Forma Vastolord (hoje vários caem em `idle.webp`/`attack.webp` em `MARSHADOW_VASTOLORD_SPRITES`)
- [ ] `/assets/player/marshadow/inFight/vastolordForm/attacks/preAttack.webp` — preparo do golpe básico em batalha — Forma Vastolord (hoje vários caem em `idle.webp`/`attack.webp` em `MARSHADOW_VASTOLORD_SPRITES`)
- [ ] `/assets/player/marshadow/inFight/vastolordForm/attacks/crit.webp` — golpe crítico em batalha — Forma Vastolord (hoje vários caem em `idle.webp`/`attack.webp` em `MARSHADOW_VASTOLORD_SPRITES`)
- [ ] `/assets/player/marshadow/inFight/vastolordForm/attacks/blockAttack.webp` — ataque após bloqueio em batalha; hoje cai em fallback — Forma Vastolord (hoje vários caem em `idle.webp`/`attack.webp` em `MARSHADOW_VASTOLORD_SPRITES`)
- [ ] `/assets/player/marshadow/inFight/vastolordForm/blocked.webp` — bloqueando em batalha — Forma Vastolord (hoje vários caem em `idle.webp`/`attack.webp` em `MARSHADOW_VASTOLORD_SPRITES`)
- [ ] `/assets/player/marshadow/inFight/vastolordForm/stun.webp` — atordoado em batalha — Forma Vastolord (hoje vários caem em `idle.webp`/`attack.webp` em `MARSHADOW_VASTOLORD_SPRITES`)
- [ ] `/assets/player/marshadow/inFight/vastolordForm/charging.webp` — carregando energia em batalha — Forma Vastolord (hoje vários caem em `idle.webp`/`attack.webp` em `MARSHADOW_VASTOLORD_SPRITES`)

## Pedidas em issues

- [ ] Dano: caindo, caído, levantando, soco na barriga e as outras poses listadas na issue (#464)
- [ ] Ataque agachado (#72)
- [ ] Animação da BattleIntro; hoje é imagem estática (#323)
- [ ] `FaceFront`, `imageFace` e imagens de movimento que faltarem (#280, #101)
- [ ] Imagens das habilidades (#287)
- [ ] Conferir as imagens que ficam pequenas por causa da largura (#419)
- [ ] Empurrando a parede da arena (#325)
- [ ] Vastolord agachado, andando agachado e caindo, `falling` (#525)

Depois de criar o emote (`idle2` e `idle3`), registre o personagem em `EMOTE_CHARACTERS`, `src/data/characters/emotes.ts`.
