# Sons gerais faltando

Sons de sistema, interface, diálogos, itens e trilhas de fundo que o código referencia mas não existem no caminho esperado — ou que hoje reutilizam outra faixa. Caminhos relativos a `public/`.

## Referenciados no código, mas faltando no disco

- [x] `/assets/songs/soundEffects/player/receiveOrUnlock/petUnlocked.mp3` — som de desbloqueio de pet (`createSounds().petUnlocked`, #480, #914)
- [ ] `/assets/songs/soundEffects/player/chargingAttack.mp3` — registrado em `createSounds().chargingAttack` (`src/utils/soundEffects.ts`); hoje só existe `chargeAttack.mp3`

## Músicas de exploração reaproveitando `LavenderTown.m4a` (`MUSICS.default`)

- [x] Tema da **Entrada do Jomásio** (`/jomasioentrance/one`)
- [x] Tema da **Biblioteca** e **Passagem Secreta** (`/library/*`)
- [x] Tema da **Sala dos Professores** (`/professorRoom/one`)
- [x] Tema da **Quadra de Futebol** (`/footballcourt/*`)
- [x] Tema da **Barragem** (`/barragem/one`)
- [x] Tema da **Sala dos Portais** (`/portalroom/one`)
- [x] Tema de **Bocaina** e lojas (`/bocaina/*`)
- [x] Tema da **Cidadela** (`/mundo/rick-and-morty`, `/mundo/capsulas`, `/mundo/gabinete-do-evil-morty`)
- [x] Temas dos **Mundos dos Portais** (`/mundo/*`)
- [x] Tema de **Shibuya**, **Grovila**, **Lagoa do Canto** e **Tanque dos Cravos**

## Músicas de batalha concentradas nas mesmas faixas

- [x] Tema próprio para as lutas dos **Vigias** (`vigiaJoao`, `vigiaJoaquim`, `vigiaLando`, `jhowsimar`)
- [x] Tema próprio para a **Masmorra** (`/battle/dungeon/*`)
- [x] Tema próprio para **Rick Tóxico**, **Doofus Jerry** e **Rick Prime**
- [x] Tema próprio para **Manim**, **Technoblade** e **Leviathan**
- [x] Tema próprio para o **Duelo PvP** (`/battle/pvp`) e **Treino** (`/training`)
- [x] Temas distintos para os **Chefes dos Mundos dos Portais** (`/battle/world/*`)
