# Lucas (`yvel`)

## Sprites

- [ ] `/assets/player/yvel/specialBackground.webp` — fundo da abertura do especial
- [ ] `/assets/player/yvel/unlockment.webp` — carta de desbloqueio, proporção ~59:86, modelo `srGuaxinim/unlockment.webp` (#143)
- [ ] `/assets/player/yvel/movement/sitting.webp` — sentado na exploração, modelo `movement/right.webp` (#52)

## Batalha

- [ ] `/assets/player/yvel/inFight/idle/idle2.webp` — emote, modelo `natsuki/inFight/idle/idle2.webp`, 602×458 (#383)
- [ ] `/assets/player/yvel/inFight/idle/idle3.webp` — emote, modelo `natsuki/inFight/idle/idle2.webp`, 602×458 (#383)
- [ ] `/assets/player/yvel/inFight/attacks/attack1.webp` — golpe 1 do combo básico, modelo `attack.webp` (#376, #380)
- [ ] `/assets/player/yvel/inFight/attacks/attack2.webp` — golpe 2 do combo básico, modelo `attack.webp` (#376, #380)
- [ ] `/assets/player/yvel/inFight/attacks/attack3.webp` — golpe 3 do combo básico, modelo `attack.webp` (#376, #380)
- [ ] `/assets/player/yvel/inFight/habilities/chargeLightning.webp` — raios em volta dele durante a carga, ~1,5× o sprite (#217, #413)

## Pedidas em issues

- [ ] Dano: caindo, caído, levantando, soco na barriga e as outras poses listadas na issue (#464)
- [ ] Ataque agachado (#72)
- [ ] Animação da BattleIntro; hoje é imagem estática (#323)
- [ ] `FaceFront`, `imageFace` e imagens de movimento que faltarem (#280, #101)
- [ ] Imagens das habilidades (#287)
- [ ] Conferir as imagens que ficam pequenas por causa da largura (#419)
- [ ] Empurrando a parede da arena (#325)
- [ ] Raios azuis ao redor dele trocando de arma (#413)

## Armas na mão (lista antiga)

Vêm da lista da issue #230. O código de hoje não pede esses arquivos; confirme antes de desenhar.

- [ ] `/assets/player/yvel/weapon_adjustable_wrench.webp`
- [ ] `/assets/player/yvel/weapon_arco_preciso.webp`
- [ ] `/assets/player/yvel/weapon_axe.webp`
- [ ] `/assets/player/yvel/weapon_bengala_juju.webp`
- [ ] `/assets/player/yvel/weapon_cajado_aprendiz.webp`
- [ ] `/assets/player/yvel/weapon_cajado_arcano.webp`
- [ ] `/assets/player/yvel/weapon_cajado_arquimago.webp`
- [ ] `/assets/player/yvel/weapon_cajado_mago.webp`
- [ ] `/assets/player/yvel/weapon_cajado_mago_mestre.webp`
- [ ] `/assets/player/yvel/weapon_cajado_real_arquimago.webp`
- [ ] `/assets/player/yvel/weapon_cajado_runas.webp`
- [ ] `/assets/player/yvel/weapon_caneta_azul.webp`
- [ ] `/assets/player/yvel/weapon_cauldron.webp`
- [ ] `/assets/player/yvel/weapon_cetro_real.webp`
- [ ] `/assets/player/yvel/weapon_cleaver.webp`
- [ ] `/assets/player/yvel/weapon_dumbbell.webp`
- [ ] `/assets/player/yvel/weapon_espada_ferro.webp`
- [ ] `/assets/player/yvel/weapon_espada_rei.webp`
- [ ] `/assets/player/yvel/weapon_espadao_artur.webp`
- [ ] `/assets/player/yvel/weapon_faca_osso.webp`
- [ ] `/assets/player/yvel/weapon_fishing_rod.webp`
- [ ] `/assets/player/yvel/weapon_hoe.webp`
- [ ] `/assets/player/yvel/weapon_lamina_arcana.webp`
- [ ] `/assets/player/yvel/weapon_livro_mestre.webp`
- [ ] `/assets/player/yvel/weapon_martelo_guerra.webp`
- [ ] `/assets/player/yvel/weapon_paint.webp`
- [ ] `/assets/player/yvel/weapon_pan.webp`
- [ ] `/assets/player/yvel/weapon_pickaxe.webp`
- [ ] `/assets/player/yvel/weapon_rolling_pin.webp`

## Áudio (não é imagem)

- [ ] `/assets/songs/soundEffects/player/characters/yvel/select.mp3` — fala ao selecionar o personagem (#54)
- [ ] `/assets/songs/soundEffects/player/characters/yvel/victory.mp3` — fala no fim da luta; sem ela usa a do srGuaxinim (#216)
- [ ] `/assets/songs/soundEffects/player/characters/yvel/defeat.mp3` — fala no fim da luta; sem ela usa a do srGuaxinim (#216)

Depois de criar o emote (`idle2` e `idle3`), registre o personagem em `EMOTE_CHARACTERS`, `src/data/characters/emotes.ts`.
