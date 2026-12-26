# Ideias de sons e músicas para adicionar

Sugestões de músicas e efeitos sonoros que ainda não foram planejados/implementados no código, mas elevariam bastante o impacto e o "game feel" do jogo.

---

## 1. Aproveitar as 15 músicas que já estão no projeto (sem uso!)

O repositório já possui **15 faixas** em `public/assets/songs/background/` que hoje ficam fora do build porque nenhuma batalha ou cena aponta para elas. Dá para dar identidade imediata a vários chefes e lugares sem precisar baixar nada novo:

| Arquivo já existente em `public/assets/songs/background/` | Sugestão de onde usar |
|---|---|
| `battle/AsgoreVouDirigir.mp3` | Batalha do **Motoqueiro Fantasma (`spiritMotocycler`)** ou **Sr. Guaxinim (Kart)** |
| `battle/Tekken7.mp3` | **Duelo PvP**, **O homem mais forte abaixo dos céus** ou **Yang Kai** |
| `battle/PokemonOmega.mp3` | **Masmorra** ou lutas contra animais/monstros de **Bocaina** e **Lagoa** |
| `battle/OnePieceRemix.m4a` | **Leviathan**, **Moby Dick** ou **Fischer** |
| `battle/kyrie-death-note.mp3` | **Evil Morty**, **Rick Prime** ou **Ains** |
| `battle/abyssEkko.mp3` | **Doofus Jerry**, **Rick Tóxico** ou **Cidadela** |
| `battle/Power.mp3` | **Manim**, **Technoblade** ou **Vigias** |
| `battle/LifeForce.mp3` | **Ouroboros**, **O devorador de mundos** ou **Plano Transcendente** |
| `battle/breakbot.mp3` | **Modo Treino**, **Jhowsimar** ou **Vigias** |
| `battle/GuiltyGear/HolyOrders.mp3` | **O cavaleiro negro** ou **Baal** |
| `battle/GuiltyGear/KeepYourselfAlive.mp3` | **Tim** ou **Muy Macho** |
| `battle/GuiltyGear/NoMercy.mp3` | **O criador do caos** ou **Mahoraga** |
| `battle/GuiltyGear/Noontide.mp3` | **A obra-prima** ou **Rei Dragão** |
| `NoEnemies.mp3` | **Sala dos Professores**, **Biblioteca** ou **Sua Casa** (clima calmo) |
| `battle/whenTalkingPreBattle.m4a` | Diálogos tensos pré-chefe (ex.: conversa com os **Vigias** antes da escolha!) |

---

## 2. Efeitos sonoros de combate (batalha)

Efeitos curtos (100–400 ms) que transformam completamente a sensação de luta:

### Ataques e reações dos NPCs
- [ ] **Ataque normal de NPC (melee)** — um som seco de golpe/pancada toda vez que qualquer NPC acerta um ataque normal no jogador (hoje só toca se o NPC específico chamar `playSound`, deixando a maioria muda)
- [ ] **Variação de golpe de NPC por tipo de dano** — pancada seca para dano `physical`, estalo arcano para `magical`
- [ ] **Golpe pesado / contra-ataque de NPC** — impacto mais grave quando `pressureStep.strike` acerta (`counter` ou `heavy`)
- [ ] **NPC erguendo a guarda / guarda quebrada** — som metálico ou de escudo quando o NPC bloqueia o combo do jogador e som de vidro/escudo quebrando ao romper a guarda
- [ ] **NPC entrando em fúria (< 30% HP)** — rugido ou pulso grave único ao chefe entrar no estado `fury`
- [ ] **NPC recebendo dano (hit confirm)** — um "thud" leve de impacto quando o golpe do jogador conecta no NPC, variando no crítico e no dano resistido/super efetivo (tabela elemental!)
- [ ] **NPC sendo empurrado (knockback) / derrubado** — som curto de arrasto no chão

### Movimentação e defesa do jogador
- [ ] **Bloqueio absorvendo dano** — som de escudo/defesa quando o jogador segura um golpe com o medidor de block
- [ ] **Quebra de bloqueio (Guard Break)** — estalo forte quando o medidor de block do jogador zera e ele fica atordoado
- [ ] **Esquiva / Dash** — "whoosh" rápido ao dar dash (e um estalo de "quase!" quando o dash atravessa um golpe em `onDodge`)
- [ ] **Pulo e pouso** — som leve de salto e de pé batendo no chão ao pousar
- [ ] **Passos na arena** — pisadas sutis durante `walk`/`run` (ou apenas no `run` para não poluir)
- [ ] **Parry normal vs Perfect Parry** — dois tons diferentes: um "clang" curto no parry comum e um sino/metal mais agudo e satisfatório no Perfect Parry
- [ ] **Esquiva por agachamento / Miss (cego/confuso)** — "swish" no ar quando um golpe erra o alvo (`miss`)

### Status, combos e HUD de batalha
- [ ] **Aplicação e tick de status** — chiado de fogo (`burn`), borbulha ácida (`poison`), pingos/corte (`bleed`), estalo de gelo (`freeze`), zumbido elétrico (`paralyze`), espiral (`confuse`/`fear`)
- [ ] **Marcos de combo** — um "ping" crescente a cada 5, 10, 20 hits no `ComboDisplay`
- [ ] **Alerta de vida baixa** — pulso sutil de batimento cardíaco quando o jogador fica abaixo de 20% de HP
- [ ] **Especial carregado (100%)** — brilho sonoro rápido quando a barra de especial ou energia enche
- [ ] **Batalha de chefe: troca de fase (Phase 2 / Phase 3)** — impacto dramático / onda sonora ao iniciar transição de fase
- [ ] **Inimigo invocado (summon) entrando na arena** — pequeno "poof"/portal quando um chefe invoca minions
- [ ] **Coleta de loot / lápide na arena** — som metálico de moedas ou brilho ao pegar drops no fim da luta

---

## 3. Efeitos sonoros de exploração, profissões e imersão

### Exploração no mapa
- [ ] **Passos no mapa** — som bem suave de passo a cada tile (com variação opcional: piso escolar, grama/quadra, terra/barragem)
- [ ] **Bater na parede / porta trancada** — "toc-toc" ou tranca fechada quando o jogador encosta numa porta bloqueada (`blockedMessage`)
- [ ] **Alerta dos Vigias** — som de apito ou "!" estilo Metal Gear quando um vigia barra a passagem
- [ ] **Abertura de porta ao sair da cena** — ligar `transitions/doorOpen.mp3` (que já existe em `public/assets/songs/transitions/doorOpen.mp3`!) nas transições de porta
- [ ] **Portal Gun** — som de disparo/abertura do portal verde e de sucção ao entrar
- [ ] **Cochilo na aula da Izelândia** — som suave de bocejo/ronco ou sino escolar ao acordar com o sono recuperado
- [ ] **Falas de diálogo com "voz" por personagem** — variações de pitch do `sansTalking.mp3` (mais grave para chefes/vigias, mais agudo para personagens leves)

### Profissões e atividades
- [ ] **Pesca (Barragem)** — arremesso da linha na água ("plop"), mordida do peixe (borbulha/alerta), molinete girando na puxada e fanfarra curta ao pescar um peixe raro/lendário
- [ ] **Mineração (pedras da Entrada / minérios)** — picareta batendo na pedra e rocha rachando/quebrando
- [ ] **Fazenda / Colheita** — som de plantar semente e arrancar colheita
- [ ] **Loja / Compra e venda** — tilintar de moedas ("ka-ching!") ao comprar ou vender itens
- [ ] **Almanax / Fusão de pets / Encantamento de cartas** — som mágico de fusão concluída com sucesso (e um som grave/engraçado se falhar ou recusar)

### Interface e momentos especiais
- [ ] **Conquista de título / conclusão de missão** — corrigir `unlockedTitle.mp3` e adicionar um som dedicado de "Missão Concluída (resgatar recompensa)"
- [ ] **Desbloqueio de personagem** — som épico estilo carta rara abrindo no modal de desbloqueio (#143)
- [ ] **Salvamento na nuvem / troca de slot** — ligar `player/gameSaved.mp3` (que já existe no disco!) no indicador de save
- [ ] **Abertura do minimapa / Portal Gun menu** — som de papel abrindo para o mapa do Jorjão

---

## 4. Ideias de novas músicas de fundo (para buscar/compor)

- [ ] **Tema de loja relaxante** — para Loja Geral, Loja de Skins, Loja do Jax e Encantador em Bocaina
- [ ] **Tema de pesca / beira d'água** — calmo e atmosférico para a Barragem e Lagoa do Canto
- [ ] **Tema de tensão / investigação** — para a Sala dos Professores, Porão da Prefeitura e Bunker do Kim-Jon-Panda
- [ ] **Tema de vitória (pós-batalha)** — loop curto celebratório enquanto o modal de vitória e o destaque (highlight) ficam abertos
- [ ] **Tema exclusivo de Fase 2 de chefes** — acelerar ou trocar a trilha quando um chefe entra na 2ª fase (Deise, Slimita, Maurão, Verdadeira Vandinha, Irmãs Planetárias, Evil Morty)
- [ ] **Tema do Almanax / Dojô** — místico/marcial para as telas de progressão diária e masmorra
