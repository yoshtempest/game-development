# Sons gerais faltando

Sons de sistema, interface, diálogos, itens e trilhas de fundo que o código referencia mas não existem no caminho esperado — ou que hoje reutilizam outra faixa. Caminhos relativos a `public/`.

## Referenciados no código, mas faltando no disco

- [ ] `/assets/songs/soundEffects/player/receiveOrUnlock/petUnlocked.mp3` — som de desbloqueio de pet (`createSounds().petUnlocked`, #480)
- [ ] `/assets/songs/soundEffects/player/chargingAttack.mp3` — registrado em `createSounds().chargingAttack` (`src/utils/soundEffects.ts`); hoje só existe `chargeAttack.mp3`

## Caminhos desalinhados no código (o arquivo existe em outra pasta/nome)

Estes áudios já existem em `public/assets/songs/soundEffects/`, mas o código aponta para outro caminho e dá 404 (ou basta corrigir a referência no código):

- [ ] `/assets/songs/soundEffects/player/unlockedTitle.mp3` — `createSounds().unlockedTitle` aponta para `player/`, mas o arquivo está em `player/receiveOrUnlock/unlockedTitle.mp3`
- [ ] `/assets/songs/soundEffects/player/characters/natsuki/nahIdWin.mp3` — `src/data/dialogues/battleConfig/configs.ts` aponta para `nahIdWin.mp3`, mas o arquivo é `nah-id-win.mp3`
- [ ] `/assets/songs/soundEffects/player/imFuckingStarving.mp3` — `src/data/dialogues/cantina/jeso.ts` aponta para `player/`, mas o arquivo está em `dialogue/imFuckingStarving.mp3`
- [ ] `/assets/songs/soundEffects/player/inWhatSense.mp3` — `src/data/dialogues/hall/jailson/four.ts` aponta para `player/`, mas o arquivo está em `dialogue/inWhatSense.mp3`
- [ ] `/assets/songs/soundEffects/player/howYouSaid.mp3` — `src/data/dialogues/hall/jailson/two.ts` aponta para `player/`, mas o arquivo está em `dialogue/howYouSaid.mp3`
- [ ] `/assets/songs/soundEffects/player/ifClassIsAmostradinho.mp3` — `src/hooks/menu/useClassSelection.ts` aponta para `player/`, mas o arquivo está em `dialogue/ifClassIsAmostradinho.mp3`
- [ ] `/assets/songs/soundEffects/player/drinkingPotion.mp3` — `src/services/items/itemEffects.ts` aponta para `player/`, mas o arquivo está em `player/useItem/drinkingPotion.mp3`
- [ ] `/assets/songs/soundEffects/player/eating.mp3` — `src/services/items/itemEffects.ts` aponta para `player/`, mas o arquivo está em `player/useItem/eating.mp3`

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
