# Sons gerais faltando

Sons de sistema, interface, diálogos, itens e trilhas de fundo que o código referencia mas não existem no caminho esperado — ou que hoje reutilizam outra faixa. Caminhos relativos a `public/`.

## Referenciados no código, mas faltando no disco

- [ ] `/assets/songs/soundEffects/player/receiveOrUnlock/petUnlocked.mp3` — som de desbloqueio de pet (`createSounds().petUnlocked`, #480)
- [ ] `/assets/songs/soundEffects/player/chargingAttack.mp3` — registrado em `createSounds().chargingAttack` (`src/utils/soundEffects.ts`); hoje só existe `chargeAttack.mp3`

## Músicas de exploração reaproveitando `LavenderTown.m4a` (`MUSICS.default`)

Hoje quase todas as áreas fora da Sala do Jailson (`JailsonTheme`), Brodiclass (`ToothlessDancing`) e Corredor Escuro/Pandemônio (`Hell`) usam `LavenderTown.m4a`. Áreas que ainda não têm tema próprio:

- [ ] Tema da **Entrada do Jomásio** (`/jomasioentrance/one`)
- [ ] Tema da **Biblioteca** e **Passagem Secreta** (`/library/*`)
- [ ] Tema da **Sala dos Professores** (`/professorRoom/one`)
- [ ] Tema da **Quadra de Futebol** (`/footballcourt/*`)
- [ ] Tema da **Barragem** (`/barragem/one`)
- [ ] Tema da **Sala dos Portais** (`/portalroom/one`)
- [ ] Tema de **Bocaina** e lojas (`/bocaina/*`)
- [ ] Tema da **Cidadela** (`/mundo/rick-and-morty`, `/mundo/capsulas`, `/mundo/gabinete-do-evil-morty`)
- [ ] Temas dos **Mundos dos Portais** (`/mundo/*`)
- [ ] Tema de **Shibuya**, **Grovila**, **Lagoa do Canto** e **Tanque dos Cravos**

## Músicas de batalha concentradas nas mesmas faixas

Hoje **23 batalhas** (mais todas as celas da Masmorra) usam `/battle/StreetFighter5KenTheme.m4a` e **todos os mundos dos portais** usam `/battle/Jojo.m4a`. Vale distribuir faixas próprias (inclusive usando as 15 músicas já presentes no repo listadas em [ideias.md](ideias.md)):

- [ ] Tema próprio para as lutas dos **Vigias** (`vigiaJoao`, `vigiaJoaquim`, `vigiaLando`, `jhowsimar`)
- [ ] Tema próprio para a **Masmorra** (`/battle/dungeon/*`)
- [ ] Tema próprio para **Rick Tóxico**, **Doofus Jerry** e **Rick Prime**
- [ ] Tema próprio para **Manim**, **Technoblade** e **Leviathan**
- [ ] Tema próprio para o **Duelo PvP** (`/battle/pvp`) e **Treino** (`/training`)
- [ ] Temas distintos para os **Chefes dos Mundos dos Portais** (`/battle/world/*`)
