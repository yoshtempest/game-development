# Sons faltando — Personagens jogáveis

Caminhos relativos a `public/`.

- **Seleção (`select.mp3`)**: tocado ao escolher o personagem (`useCharacterVoice.ts`, #54). Sem o arquivo, fica mudo.
- **Fim da luta (`victory.mp3` / `defeat.mp3`)**: tocado no `BattleOutro` (`useOutroSound.ts`, #216). Sem o arquivo, cai no fallback do `srGuaxinim`.
- **Ataque básico / crítico**: configurados em `src/data/player/attackSounds.ts`. Personagens fora da tabela ficam mudos no ataque básico; sem `critSound`, o crítico usa o som normal.

---

## Lucauã (`babidi`)

Já tem: `select.mp3`, `victory.mp3`, `defeat.mp3`, `attack.mp3`, `shot.mp3`, `missile.mp3`, `openPortal.mp3`, `teleport.mp3`, `domainExpansion.mp3`.

- [ ] `/assets/songs/soundEffects/player/characters/babidi/critical.mp3` — golpe crítico próprio (`ATTACK_SOUNDS.babidi.critSound`)
- [ ] `/assets/songs/soundEffects/player/characters/babidi/fishingNet.mp3` — arremesso/captura da Rede de Pesca
- [ ] `/assets/songs/soundEffects/player/characters/babidi/toxicForm.mp3` — ativação do Modo Tóxico
- [ ] `/assets/songs/soundEffects/player/characters/babidi/machineGamaLaser.mp3` — laser dos olhos do Machine Gama
- [ ] `/assets/songs/soundEffects/player/characters/babidi/machineGamaThrusters.mp3` — propulsores do Machine Gama
- [ ] `/assets/songs/soundEffects/player/characters/babidi/machineGamaSelfDestruct.mp3` — autodestruição do Machine Gama

## Camilly (`camyKaze`)

Pasta `public/assets/songs/soundEffects/player/characters/camyKaze/` não existe ainda (existe apenas `kamykaze/defeat.mp3` com grafia diferente, que hoje não é carregado porque o `CharacterId` é `camyKaze`).

- [ ] `/assets/songs/soundEffects/player/characters/camyKaze/select.mp3` — fala de seleção (#54)
- [ ] `/assets/songs/soundEffects/player/characters/camyKaze/victory.mp3` — fala de vitória; hoje cai no `srGuaxinim` (#216)
- [ ] `/assets/songs/soundEffects/player/characters/camyKaze/defeat.mp3` — fala de derrota; hoje cai no `srGuaxinim` (renomear/mover `kamykaze/defeat.mp3` ou gravar nova, #216)
- [ ] `/assets/songs/soundEffects/player/characters/camyKaze/attack.mp3` — ataque básico próprio (hoje mudo, sem entrada em `ATTACK_SOUNDS`)
- [ ] `/assets/songs/soundEffects/player/characters/camyKaze/critical.mp3` — golpe crítico próprio
- [ ] Sons das magias compartilhadas com o Levi (Aquos, Raikou, Darkus, Subterra, Ventus, Cryo, Haos, Natura — ver seção de Magias abaixo)

## Eduarda (`drika`)

Já tem: `normalAttack.mp3`, `gunShot.mp3`, `posGunShot.mp3`, `special.mp3`.

- [ ] `/assets/songs/soundEffects/player/characters/drika/select.mp3` — fala de seleção (#54)
- [ ] `/assets/songs/soundEffects/player/characters/drika/victory.mp3` — fala de vitória; hoje cai no `srGuaxinim` (#216)
- [ ] `/assets/songs/soundEffects/player/characters/drika/defeat.mp3` — fala de derrota; hoje cai no `srGuaxinim` (#216)
- [ ] `/assets/songs/soundEffects/player/characters/drika/critical.mp3` — golpe crítico próprio
- [ ] `/assets/songs/soundEffects/player/characters/drika/sigilo.mp3` — ativação do Sigilo (morder o dedo / riscar o chão)
- [ ] `/assets/songs/soundEffects/player/characters/drika/knifeSlash.mp3` — cortes de faca / lâminas angelicais / foice

## Emanuel (`ematron`)

Já tem: `victory.mp3`, `defeat.mp3`, `critical.mp3`, `chargingKi.mp3`, `kamehameha.mp3`, `teleport.mp3`, `throwGenkiDama.mp3`.

- [ ] `/assets/songs/soundEffects/player/characters/ematron/select.mp3` — fala de seleção (#54)
- [ ] `/assets/songs/soundEffects/player/characters/ematron/attack.mp3` — ataque básico próprio (hoje reutiliza `punch.mp3` / `kick.mp3` genéricos)
- [ ] `/assets/songs/soundEffects/player/characters/ematron/ssj.mp3` — transformação Super Saiyajin
- [ ] `/assets/songs/soundEffects/player/characters/ematron/kaioken.mp3` — ativação do Kaioken
- [ ] `/assets/songs/soundEffects/player/characters/ematron/clone.mp3` — invocação do Clone
- [ ] `/assets/songs/soundEffects/player/characters/ematron/hakai.mp3` — Expansão de Domínio / Hakai

## Larissa (`laricell`)

Já tem: `victory.mp3`, `attack.mp3`, `critical.mp3` (existe no disco, falta ligar em `ATTACK_SOUNDS.laricell.critSound`), `rechargeArm.mp3`.

- [ ] `/assets/songs/soundEffects/player/characters/laricell/select.mp3` — fala de seleção (#54)
- [ ] `/assets/songs/soundEffects/player/characters/laricell/defeat.mp3` — fala de derrota; hoje cai no `srGuaxinim` (#216)
- [ ] `/assets/songs/soundEffects/player/characters/laricell/smokeBomb.mp3` — arremesso e estouro da Bomba de Fumaça
- [ ] `/assets/songs/soundEffects/player/characters/laricell/barrier.mp3` — criação/quebra da barreira de controle
- [ ] `/assets/songs/soundEffects/player/characters/laricell/vampireBite.mp3` — efeito da aura/vampirismo

## Levi (`levi`)

Pasta `public/assets/songs/soundEffects/player/characters/levi/` ainda não existe.

- [ ] `/assets/songs/soundEffects/player/characters/levi/select.mp3` — fala de seleção (#54)
- [ ] `/assets/songs/soundEffects/player/characters/levi/victory.mp3` — fala de vitória; hoje cai no `srGuaxinim` (#216)
- [ ] `/assets/songs/soundEffects/player/characters/levi/defeat.mp3` — fala de derrota; hoje cai no `srGuaxinim` (#216)
- [ ] `/assets/songs/soundEffects/player/characters/levi/attack.mp3` — ataque básico próprio (hoje mudo, sem entrada em `ATTACK_SOUNDS`)
- [ ] `/assets/songs/soundEffects/player/characters/levi/critical.mp3` — golpe crítico próprio
- [ ] Sons das magias compartilhadas com a Camilly (ver seção de Magias abaixo)

## Marcelo (`marshadow`)

Já tem: `select.mp3`, `victory.mp3`, `defeat.mp3`, `IfPerfectVictory.mp3`, `sword-slash-1.mp3`, `sword-slash-2.mp3`, `sword-slash-4.mp3`, `sword-deflected.mp3`, `preAtomic.mp3`, `atomic.mp3`, `getsugaTenshou.mp3`, `mugetsu.mp3`, `bankai.mp3`, `vastolordTransformation.mp3`.

- [ ] `/assets/songs/soundEffects/player/characters/marshadow/critical.mp3` — golpe crítico próprio (`ATTACK_SOUNDS.marshadow.critSound`)
- [ ] `/assets/songs/soundEffects/player/characters/marshadow/granReyCero.mp3` — disparo do Gran Rey Cero
- [ ] `/assets/songs/soundEffects/player/characters/marshadow/vastolordLaser.mp3` — disparo do laser na Forma Vastolord

## Riquelme (`natsuki`)

Já tem: `select.mp3`, `victory.mp3`, `defeat.mp3`, `hollowPurple.mp3`, `honored-one.mp3`, `kokusen.mp3`, `nah-id-win.mp3`, `openedDomain.mp3`, `reversalRed.mp3`, `rioiki.mp3`.

- [ ] `/assets/songs/soundEffects/player/characters/natsuki/attack.mp3` — ataque básico próprio (hoje reutiliza `punch.mp3` / `kick.mp3` genéricos)
- [ ] `/assets/songs/soundEffects/player/characters/natsuki/critical.mp3` — golpe crítico próprio
- [ ] `/assets/songs/soundEffects/player/characters/natsuki/divergentFist.mp3` — ativação/segundo impacto do Punho Divergente
- [ ] `/assets/songs/soundEffects/player/characters/natsuki/lapseBlue.mp3` — esfera Azul (criação/atração)

## Samuel (`samurion`)

Já tem: `bongo-hit.mp3`, `cartoon-hammer.mp3`, `everson-zoio-e-a-sua-ultima-marreta.mp3`.

- [ ] `/assets/songs/soundEffects/player/characters/samurion/select.mp3` — fala de seleção (#54)
- [ ] `/assets/songs/soundEffects/player/characters/samurion/victory.mp3` — fala de vitória; hoje cai no `srGuaxinim` (#216)
- [ ] `/assets/songs/soundEffects/player/characters/samurion/defeat.mp3` — fala de derrota; hoje cai no `srGuaxinim` (#216)
- [ ] `/assets/songs/soundEffects/player/characters/samurion/attack.mp3` — ataque básico próprio (hoje sem entrada em `ATTACK_SOUNDS`)
- [ ] `/assets/songs/soundEffects/player/characters/samurion/critical.mp3` — golpe crítico próprio
- [ ] `/assets/songs/soundEffects/player/characters/samurion/grimoire.mp3` — invocação/troca de arma no Grimório
- [ ] `/assets/songs/soundEffects/player/characters/samurion/gutsSlash.mp3` — corte aéreo / estocada / dash da espada do Guts
- [ ] `/assets/songs/soundEffects/player/characters/samurion/berserkArmor.mp3` — fechamento da Armadura de Berserker
- [ ] `/assets/songs/soundEffects/player/characters/samurion/cruelSun.mp3` — Cruel Sun / Sol do Escanor
- [ ] `/assets/songs/soundEffects/player/characters/samurion/eclipse.mp3` — ativação do Eclipse

## Artur (`srGuaxinim`)

Já tem: `victory.mp3`, `defeat.mp3`, `ORA!.mp3`, `carExplosion.mp3`, `clap.mp3`, `prePalm.mp3`, `returning-time.mp3`.

- [ ] `/assets/songs/soundEffects/player/characters/srGuaxinim/select.mp3` — fala de seleção (#54)
- [ ] `/assets/songs/soundEffects/player/characters/srGuaxinim/critical.mp3` — golpe crítico próprio
- [ ] `/assets/songs/soundEffects/player/characters/srGuaxinim/strayCat.mp3` — bolhas de ar do Stray Cat (lançamento e estouro)
- [ ] `/assets/songs/soundEffects/player/characters/srGuaxinim/kartDrive.mp3` — motor/corrida do Bomb Kart e Kart Domain

## Mayra (`yra`)

Pasta `public/assets/songs/soundEffects/player/characters/yra/` ainda não existe.

- [ ] `/assets/songs/soundEffects/player/characters/yra/select.mp3` — fala de seleção (#54)
- [ ] `/assets/songs/soundEffects/player/characters/yra/victory.mp3` — fala de vitória; hoje cai no `srGuaxinim` (#216)
- [ ] `/assets/songs/soundEffects/player/characters/yra/defeat.mp3` — fala de derrota; hoje cai no `srGuaxinim` (#216)
- [ ] `/assets/songs/soundEffects/player/characters/yra/attack.mp3` — ataque básico próprio (hoje mudo, sem entrada em `ATTACK_SOUNDS`)
- [ ] `/assets/songs/soundEffects/player/characters/yra/critical.mp3` — golpe crítico próprio
- [ ] `/assets/songs/soundEffects/player/characters/yra/seal.mp3` — ativação de selo (`yraSeals`)
- [ ] `/assets/songs/soundEffects/player/characters/yra/hydroPump.mp3` — jato d'água (`hydroPump`)
- [ ] `/assets/songs/soundEffects/player/characters/yra/blades.mp3` — disparo das lâminas de água
- [ ] `/assets/songs/soundEffects/player/characters/yra/vortice.mp3` — vórtice / prisão de água (`cage`)

## Lucas (`yvel`)

Já tem: `chaves-pancada.mp3`, `john-cenaaaa.mp3`, `last-hit.mp3`, `minecrafthit.mp3`, `two-or-less-damage.mp3`.

- [ ] `/assets/songs/soundEffects/player/characters/yvel/select.mp3` — fala de seleção (#54)
- [ ] `/assets/songs/soundEffects/player/characters/yvel/victory.mp3` — fala de vitória; hoje cai no `srGuaxinim` (#216)
- [ ] `/assets/songs/soundEffects/player/characters/yvel/defeat.mp3` — fala de derrota; hoje cai no `srGuaxinim` (#216)
- [ ] `/assets/songs/soundEffects/player/characters/yvel/attack.mp3` — ataque básico próprio (hoje reutiliza `punch.mp3` / `kick.mp3` genéricos)
- [ ] `/assets/songs/soundEffects/player/characters/yvel/critical.mp3` — golpe crítico próprio
- [ ] `/assets/songs/soundEffects/player/characters/yvel/throwWeapon.mp3` — arremesso de arma (`throwWeapon`)
- [ ] `/assets/songs/soundEffects/player/characters/yvel/copyWeapon.mp3` — cópia de arma (`copyArm`)

## Magias dos Magos (`camyKaze` e `levi`)

Um som por elemento (8 efeitos compartilhados entre Camilly e Levi) já cobriria todas as 26 magias:

- [ ] `/assets/songs/soundEffects/player/magic/aquos.mp3` — magias de água (Bolha, Tsunami, Jato d'Água)
- [ ] `/assets/songs/soundEffects/player/magic/raikou.mp3` — magias elétricas (Eletrizar, Disparos Elétricos)
- [ ] `/assets/songs/soundEffects/player/magic/darkus.mp3` — magias sombrias (Prisão Sombria, Shadow Ball, Necromancia, Capturar Alma)
- [ ] `/assets/songs/soundEffects/player/magic/subterra.mp3` — magias de terra (Arremesso, Esfera, Espinhos, Armadura, Muralha)
- [ ] `/assets/songs/soundEffects/player/magic/ventus.mp3` — magias de vento (Passos Rápidos, Empurrão, Puxão)
- [ ] `/assets/songs/soundEffects/player/magic/cryo.mp3` — magias de gelo (Espinhos de Gelo, Ruptura, Congelar)
- [ ] `/assets/songs/soundEffects/player/magic/haos.mp3` — magias de luz (Cura, Flash, Esfera de Energia)
- [ ] `/assets/songs/soundEffects/player/magic/natura.mp3` — magias de natureza (Vinhas, Vine Whip, Margarida)
