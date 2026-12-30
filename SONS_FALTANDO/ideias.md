# Ideias de sons e músicas para adicionar

Catálogo de sugestões criativas de músicas e efeitos sonoros (incluindo referências de animes, games e memes) que ainda não foram planejados no código, mas combinam direto com o estilo do **Jomásio Adventures**.

---

## 1. Aproveitar as 15 músicas que já estão no projeto (CONCLUÍDO!)

Todas as **15 faixas** anteriores em `public/assets/songs/background/` agora estão ligadas em batalhas, cenas de exploração e na abordagem pré-luta dos Vigias:

| Arquivo em `public/assets/songs/background/` | Onde está sendo usado |
|---|---|
| `battle/AsgoreVouDirigir.mp3` | **Sr. Guaxinim** (`brodiclass`) |
| `battle/Tekken7.mp3` | **Duelo PvP** (`/battle/pvp`) |
| `battle/PokemonOmega.mp3` | **Bode**, **Cão morto de fome** e **Baiano (Masmorra)** |
| `battle/OnePieceRemix.m4a` | **Peixe morto de fome (`hungryFish`)** |
| `battle/kyrie-death-note.mp3` | **Mundo de Jibaro** (exploração + chefe **Ains**) |
| `battle/abyssEkko.mp3` | **Doofus Jerry**, **Reator** e salas da **Cidadela** (`/mundo/capsulas`, `/mundo/janela-do-tempo`, `/mundo/mente-do-gato`, `/mundo/toxico`) |
| `battle/Power.mp3` | **Denis (`director`)** e **Rei dos Mortos de Fome (`pcroomThree`)** |
| `battle/LifeForce.mp3` | **Plano Transcendente** (exploração) e **Outro Eu (`otherSelf` fase 2)** |
| `battle/breakbot.mp3` | **Modo Treino** (`/training`) |
| `battle/GuiltyGear/HolyOrders.mp3` | **Fragmento de Vandinha (`pcroomTwo`)** |
| `battle/GuiltyGear/KeepYourselfAlive.mp3` | **Muy Macho (Masmorra)** |
| `battle/GuiltyGear/NoMercy.mp3` | **Morto de Fome (`pcroomOne`)** e **Lupita (Masmorra)** |
| `battle/GuiltyGear/Noontide.mp3` | **Duque (Masmorra)** |
| `NoEnemies.mp3` | **Entrada do Jomásio**, **Sua Casa**, **Casa do Denis** e **Almanax** |
| `battle/whenTalkingPreBattle.m4a` | Abordagem pré-luta dos **Vigias** (`useGuardEncounter`) |

---

## 2. Músicas novas sugeridas (por chefe, cenário e mundo) (CONCLUÍDO!)

### Chefes marcantes e fases 2
- [x] **Evil Morty** — `battle/EvilMortyEpic.m4a` (exploração da Cidadela/Gabinete + Fase 1) + `battle/RickAndMortyMetal.mp3` (Fase 2+)
- [x] **Manim (professor de química)** — `battle/BreakingBadRemix.mp3` (+ Fase 2 `battle/phase2/BleachTreachery.mp3`)
- [x] **Vigias (`vigiaJoao`, `vigiaJoaquim`, `vigiaLando`, `jhowsimar`)** — `battle/MgsEncounter.m4a` (Vigias) e `battle/GtaSanAndreasTheme.m4a` (Jhow Simar / Cantina)
- [x] **Baal** — `battle/TheOnlyThingTheyFearIsYou.mp3` (Fase 1) + `battle/BuryTheLight.webm` (Fase 2)
- [x] **Mahoraga** — `battle/JjkThunderclap.webm` (Fase 1) + `battle/MalevolentShrine.webm` (Fase 2)
- [x] **Maurão** — `battle/HalloweenMetal.m4a` (Fase 1) + `battle/EdgeOfChainsaw.mp3` (Fase 2)
- [x] **Maugrelo** — `battle/PhoenixWrightCornered.mp3` (Fase 1) + `battle/IlVentoDOro.mp3` (Fase 2)
- [x] **Technoblade** — `battle/PigstepRemix.m4a`
- [x] **Leviathan** — `battle/AbandonShip.mp3` (Fase 1) + `battle/TheOpenedWay.mp3` (Fase 2)
- [x] **Rick Tóxico / Doofus Jerry / Rick Prime** — `battle/RickAndMortyMetal.mp3` (Rick Tóxico / Rick Prime) e `battle/abyssEkko.mp3` (Doofus Jerry)
- [x] **Ouroboros / Chefe final** — `battle/EldenRingFinalBattle.mp3`
- [x] **Troca para Fase 2 de chefes** — `phase2AudioSrc` com `battle/phase2/BleachTreachery.mp3`, `battle/phase2/DbsUltimateBattleBr.mp3` e `battle/phase2/AbyssWatchers.webm`

### Mundos dos Portais (`/mundo/*`)
- [x] **Bleach** — `battle/phase2/BleachTreachery.mp3` (exploração) / `worlds/BleachClavarLaEspada.m4a` (batalha)
- [x] **Dragon Ball** — `worlds/DbzSsj3Theme.mp3` (exploração) / `worlds/DbsUltimateBattleInst.m4a` (batalha)
- [x] **Jujutsu** — `worlds/JjkDelirious.webm` (exploração) / `worlds/JjkSpecialz.webm` (Shibuya + batalha)
- [x] **JoJo** — `worlds/JojoPillarMen.m4a` (exploração) / `worlds/JojoStardustCrusaders.mp3` (batalha) / `worlds/JojoKiraTheme.m4a` (Passagem Secreta, Porão e Verdadeira Vandinha)
- [x] **Nanatsu no Taizai** — `worlds/NanatsuPerfectTime.mp3` (exploração) / `worlds/NanatsuEscanorTheme.mp3` (batalha)
- [x] **Fate** — `worlds/FateEmiyaTheme.m4a` (exploração e batalha)
- [x] **Draconicum Domain** — `worlds/SkyrimDragonborn.mp3` (exploração, Tanque dos Cravos e batalha)
- [x] **Dracula** — `worlds/CastlevaniaDraculaCastle.m4a` (exploração) / `worlds/CastlevaniaBloodyTears.m4a` (batalha) / `worlds/CastlevaniaVampireKiller.mp3` (Masmorra)
- [x] **Harry Potter** — `worlds/HarryPotterHedwigsTheme.webm` (exploração e batalha)
- [x] **Supernatural** — `worlds/SupernaturalWaywardSon.m4a` (exploração e batalha)
- [x] **Cidadela** — `battle/EvilMortyEpic.m4a` (Praça e Gabinete) / `battle/abyssEkko.mp3` (Cápsulas, Janela do Tempo, Mente do Gato, Pântano Tóxico)

### Exploração, lojas e atividades
- [x] **Lojas (Bocaina, Jax, Skins, Encantador)** — `explore/WiiShopChannel.m4a`, `explore/UndertaleShop.m4a`, `explore/ZeldaShop.m4a`
- [x] **Pesca (Barragem / Lagoa do Canto)** — `explore/StardewPelicanTown.m4a` e `explore/ZoraDomain.m4a`
- [x] **Sala dos Professores / Biblioteca / Diretoria** — `explore/Persona5BeneathTheMask.m4a`
- [x] **Quadra de Futebol** — `explore/InazumaElevenOp1.mp3` (exploração) / `battle/SuperMarioStrikers.mp3` (Neimito e Dojô)
- [x] **Masmorra** — `worlds/CastlevaniaVampireKiller.mp3` (exploração) / `battle/MantisLords.m4a` + Guilty Gear / Pokémon (celas)
- [x] **Tela de Vitória (pós-batalha)** — `victory/Ff7VictoryFanfare.m4a` e `victory/GtaMissionPassed.m4a`

---

## 3. Efeitos sonoros de combate (o que ainda não foi planejado)

### Ataques normais e reações dos NPCs
- [ ] **Ataque normal de NPC (melee)** — som de golpe tocado sempre que qualquer NPC acertar um melee (hoje a maioria dos NPCs bate em silêncio!): ex. *Street Fighter II — Punch/Hit*, *DBZ — Soco seco* ou variação de *Tapa do Chaves*
- [ ] **Ataque mágico de NPC** — estalo arcano para golpes `magical` (ex. *Undertale — Magic Zap* ou *Terraria — Magic Cast*)
- [ ] **Golpe pesado / contra-ataque de NPC** — impacto grave (*Smash Bros — Home-Run Bat*, *Street Fighter — Heavy Hit* ou *Metal Pipe falling* em modo meme!)
- [ ] **NPC erguendo guarda / guarda quebrada** — som de escudo metálico (*Sekiro / Dark Souls — Block*) + vidro estilhaçando ao quebrar (*Smash Bros — Shield Break*)
- [ ] **NPC entrando em fúria (< 30% HP)** — rugido curto ou *DBZ — Aura Flare*
- [ ] **Hit confirm no NPC (ao acertar)** — pancada leve no golpe normal, som mais agudo em golpe **super efetivo** (*Pokémon — Super Effective*), som abafado em **resistido** (*Pokémon — Not Very Effective*), e estouro em **crítico** (*TF2 — Critical Hit* ou *Persona 5 — Weak/Crit*)
- [ ] **NPC empurrado (knockback)** — derrapagem rápida no chão (*DBZ — Ground Skid*)
- [ ] **Troca de fase de chefe** — grave cinematográfico (*Dark Souls — Boss Phase 2* ou *JoJo — Za Warudo Bass Drop*)
- [ ] **Summon entrando na arena** — *Naruto — Poof* ou *Terraria — Summon*

### Movimentação, defesa e feedback do jogador
- [ ] **Parry normal vs Perfect Parry** — *Street Fighter III: 3rd Strike — Parry* no normal e *Sekiro — Deflect* / *Ultrakill — Parry* no Perfect Parry!
- [ ] **Bloqueio absorvendo dano** — *Street Fighter — Guard Thud*
- [ ] **Guard Break no jogador** — *Super Smash Bros — Shield Break*
- [ ] **Dash / Esquiva perfeita** — *Hollow Knight / Celeste — Dash* normal e *DBZ — Instant Transmission / Z-Vanish* quando o dash atravessa um ataque (`onDodge`)
- [ ] **Pulo e pouso** — *Mario / Celeste — Jump* suave e som curto de pés no chão ao aterrissar
- [ ] **Erro / esquiva agachada (`miss`)** — *Cartoon / Anime — Whoosh* no ar
- [ ] **Passos correndo na arena** — pisadas leves só durante `run`
- [ ] **Marcos de combo (5, 10, 20, 30+ hits)** — *Devil May Cry* / *Killer Instinct* ("Stylish!", "Ultra Combo!") ou ping musical ascendente
- [ ] **Alerta de vida baixa (< 20% HP)** — batimento cardíaco suave ou *Pokémon / Zelda — Low HP Beep*
- [ ] **Especial / energia cheia (100%)** — *Street Fighter — Super Meter Full* ou *DBZ — Power Up Ding*
- [ ] **Morte do jogador** — *Dark Souls — YOU DIED*, *GTA — Wasted* (já existe `wasted_2.mp3`!) ou *Roblox — Oof*

### Status em batalha
- [ ] **Queimadura (`burn`)** — chiado de fogo (*Minecraft / Pokémon — Burn*)
- [ ] **Veneno (`poison`)** — borbulha ácida (*Pokémon — Poison*)
- [ ] **Sangramento (`bleed`)** — corte fino + gota (*Elden Ring — Hemorrhage*)
- [ ] **Congelamento (`freeze`)** — gelo cristalizando e rachando (*Pokémon — Freeze* / *Sub-Zero*)
- [ ] **Paralisia (`paralyze`)** — choque elétrico curto (*Pokémon — Paralyze*)
- [ ] **Confusão / Medo (`confuse`/`fear`)** — espiral cartoon ou sussurro tenso

---

## 4. Ideias de sons para habilidades de personagens (referências diretas)

- [ ] **Samuel (`samurion`) — Espada do Guts** — o clássico **CLANG** metálico de *Berserk (2016)* nos golpes da Dragonslayer + som de livro abrindo (*Black Clover*) no Grimório + fogo intenso (*Seven Deadly Sins*) no Cruel Sun!
- [ ] **Mayra (`yra`) — Selos e Água** — som clássico de **selos de mão de Naruto** (*tchak-tchak*) a cada selo apertado + *Pokémon — Hydro Pump* no jato d'água!
- [ ] **Marcelo (`marshadow`) — Vastolord / Gran Rey Cero** — som clássico de carga e disparo de **Cero de Bleach** + *Bleach — Shunpo* no dash!
- [ ] **Emanuel (`ematron`) — SSJ / Kaioken** — grito e aura de **Super Saiyajin / Kaioken** de *Dragon Ball Z* + *Instant Transmission* no teleporte!
- [ ] **Artur (`srGuaxinim`) — Stray Cat / Bomb Kart** — estalo de polegar do **Killer Queen** (*JoJo*) + *Mario Kart — Boost / Blue Shell* no Kart!
- [ ] **Lucauã (`babidi`) — Portais / Machine Gama** — disparo original da **Portal Gun de Rick and Morty** + laser/propulsor do **Homem de Ferro** no Machine Gama!
- [ ] **Riquelme (`natsuki`) — Punho Divergente / Azul** — duplo impacto do **Divergent Fist** (*Jujutsu Kaisen*) + zumbido gravitacional do **Lapse Blue**!
- [ ] **Lucas (`yvel`) — Armas e memes** — *Minecraft / Terraria — Throw* + mais sons de meme (*Tapa do Chaves*, *Bonk*, *Metal Pipe*) em golpes aleatórios!
- [ ] **Eduarda (`drika`) — Sigilo / Lâminas** — *Devil May Cry — Ebony & Ivory* na pistola e corte rápido de anime nas lâminas/foice!
- [ ] **Larissa (`laricell`) — Bomba de Fumaça** — *CS:GO / Valorant — Smoke Pop*!
- [ ] **Camilly & Levi (`camyKaze` / `levi`) — Magias** — sons elementais de *Skyrim* / *Pokémon* / *Harry Potter* (um por elemento)!

---

## 5. Efeitos sonoros de exploração, profissões e memes

- [ ] **Abordagem dos Vigias** — som de alerta do **Metal Gear Solid (`!`)** quando o vigia para o jogador na porta!
- [ ] **Vigia derrotado indo embora** — *Sad Violin* curtinho ou *SpongeBob — Sad Trombone (wah-wah-wah)* enquanto ele sai andando!
- [ ] **Porta abrindo / fechando** — ligar `transitions/doorOpen.mp3` (que já existe no repo!) nas transições de porta, e *Resident Evil — Locked Door* em portas trancadas!
- [ ] **Portal Gun na exploração** — som do disparo da **Portal Gun de Rick and Morty** ao abrir e atravessar!
- [ ] **Cochilo na aula da Izelândia** — ronco cartoon (*"honk shoo mimimi"*) no escuro + **sinal de escola** ao acordar com o sono recuperado!
- [ ] **Pesca (Barragem)** — *Animal Crossing / Stardew Valley*: arremesso ("plop"), mordida na boia, molinete girando e fanfarra ao capturar peixe raro/lendário!
- [ ] **Mineração (pedras)** — *Minecraft — Stone Mining + Break*!
- [ ] **Colheita / Fazenda** — *Stardew Valley — Harvest Pop*!
- [ ] **Loja (compra/venda)** — *Mario Coin* / *Sonic Ring* / *Ka-ching!* (e um *"What're ya buyin'?"* do mercador de *Resident Evil 4* ao abrir a loja!)
- [ ] **Baú / Desbloqueio de personagem ou pet** — *Zelda — Treasure Chest Fanfare*, *Yu-Gi-Oh — Card Draw* ou *Clash Royale — Legendary Drop*!
- [ ] **Carinho no pet** — som fofo de *Minecraft Wolf/Cat* ou *Undertale — Petting*!
- [ ] **Passos na exploração** — pisadas bem sutis no piso da escola / grama da quadra / terra da barragem!
- [ ] **Salvar o jogo** — ligar `player/gameSaved.mp3` (que já existe em `public/assets/songs/soundEffects/player/`) quando o save confirma!
- [ ] **Mapa do Jorjão** — som de papel/mapa abrindo (*Minecraft / Skyrim — Map Open*)!
- [ ] **Vozes nos diálogos** — variações de pitch do `sansTalking.mp3` (grave para chefes/vigias, normal para aliados, agudo para pets/gatos)!
