# Samuel (`samurion`)

## Sprites

- [ ] `/assets/player/samurion/specialBackground.webp` — fundo da abertura do especial
- [ ] `/assets/player/samurion/unlockment.webp` — carta de desbloqueio, proporção ~59:86, modelo `srGuaxinim/unlockment.webp` (#143)
- [ ] `/assets/player/samurion/movement/sitting.webp` — sentado na exploração, modelo `movement/right.webp` (#52)

## Batalha

- [ ] `/assets/player/samurion/inFight/Guts/idle/idle2.webp` — emote, modelo `natsuki/inFight/idle/idle2.webp`, 602×458 (#383)
- [ ] `/assets/player/samurion/inFight/Guts/idle/idle3.webp` — emote, modelo `natsuki/inFight/idle/idle2.webp`, 602×458 (#383)
- [ ] `/assets/player/samurion/inFight/Escanor/idle/idle2.webp` — emote, modelo `natsuki/inFight/idle/idle2.webp`, 602×458 (#383)
- [ ] `/assets/player/samurion/inFight/Escanor/idle/idle3.webp` — emote, modelo `natsuki/inFight/idle/idle2.webp`, 602×458 (#383)
- [ ] `/assets/player/samurion/inFight/Guts/attacks/attack1.webp` — golpe 1 do combo básico, modelo `attack.webp` (#376, #380)
- [ ] `/assets/player/samurion/inFight/Guts/attacks/attack2.webp` — golpe 2 do combo básico, modelo `attack.webp` (#376, #380)
- [ ] `/assets/player/samurion/inFight/Guts/attacks/attack3.webp` — golpe 3 do combo básico, modelo `attack.webp` (#376, #380)
- [ ] `/assets/player/samurion/inFight/Escanor/attacks/attack1.webp` — golpe 1 do combo básico, modelo `attack.webp` (#376, #380)
- [ ] `/assets/player/samurion/inFight/Escanor/attacks/attack2.webp` — golpe 2 do combo básico, modelo `attack.webp` (#376, #380)
- [ ] `/assets/player/samurion/inFight/Escanor/attacks/attack3.webp` — golpe 3 do combo básico, modelo `attack.webp` (#376, #380)
- [ ] `/assets/player/samurion/inFight/Diane/attacks/attack1.webp` — golpe 1 do combo básico, modelo `attack.webp` (#376, #380)
- [ ] `/assets/player/samurion/inFight/Diane/attacks/attack2.webp` — golpe 2 do combo básico, modelo `attack.webp` (#376, #380)
- [ ] `/assets/player/samurion/inFight/Diane/attacks/attack3.webp` — golpe 3 do combo básico, modelo `attack.webp` (#376, #380)
- [ ] Invocação do grimório por arma, ~500 ms: batida no ar (martelo), corte (espada) e corte (machado). Hoje existe só `invokGrimory/withHammer.webp` (#341)
- [ ] `/assets/player/samurion/inFight/default/habilities/grimoire/background.webp` — fundo do botão do grimório (#329)

## Pedidas em issues

- [ ] Dano: caindo, caído, levantando, soco na barriga e as outras poses listadas na issue (#464)
- [ ] Ataque agachado (#72)
- [ ] Animação da BattleIntro; hoje é imagem estática (#323)
- [ ] `FaceFront`, `imageFace` e imagens de movimento que faltarem (#280, #101)
- [ ] Imagens das habilidades (#287)
- [ ] Conferir as imagens que ficam pequenas por causa da largura (#419)
- [ ] Empurrando a parede da arena (#325)
- [ ] Com o machado: `samurion/inFight/Escanor/attacks/attack.webp` (hoje reusa `preAttack`) e `Escanor/movement/walk.webp` (hoje desliza parado). Com o martelo (`Diane/`): agachado, andando agachado e pulo (#329)
- [ ] Armadura de Berserker: só existe `Guts/idle/berserkArmor.webp`; faltam corrida, ataque, pulo e bloqueio, que hoje usam a imagem parada, e as habilidades usam a arte sem armadura (#385)

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/player/characters/samurion/select.mp3` — fala ao selecionar o personagem (#54)
- [ ] `/assets/songs/soundEffects/player/characters/samurion/victory.mp3` — fala no fim da luta; sem ela usa a do srGuaxinim (#216)
- [ ] `/assets/songs/soundEffects/player/characters/samurion/defeat.mp3` — fala no fim da luta; sem ela usa a do srGuaxinim (#216)

Depois de criar o emote (`idle2` e `idle3`), registre o personagem em `EMOTE_CHARACTERS`, `src/data/characters/emotes.ts`.
