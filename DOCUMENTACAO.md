# Documentação do Jogo — Jomasio Adventures

---

## 1. INTRODUÇÃO

### O que é este documento?

Este documento é o artefato de requisitos do projeto **Jomasio Adventures**, um RPG 2D em grid baseado no ambiente do Ceti Jomásio dos Santos Barros. Ele descreve as funcionalidades, regras, restrições e arquitetura do sistema para servir como referência durante o desenvolvimento e manutenção do jogo.

### Para quem este documento é feito?

- **Desenvolvedores** que precisam entender a estrutura do código e as regras de negócio
- **Testadores** que validam o comportamento do sistema
- **Novos contribuidores** que ingressam no projeto
- **Orientadores / avaliadores** que acompanham o progresso do projeto

---

## 2. DESCRIÇÃO GERAL DO PRODUTO

### Qual é a situação atual?

O jogo está em desenvolvimento ativo. Atualmente conta com:

- Motor de exploração em grid (17 colunas × 13 linhas) com tiles dinâmicos
- 15+ cenários interconectados (hall, PC room, cantina, cafeteria, biblioteca, diretoria, campos de futebol, hellroom, etc.)
- Sistema de batalha em tempo real com 3 variantes de projéteis (comum, puxão e chuva de projéteis)
- Sistema de missões com 4 categorias: história, secundárias, batalha, diárias/semanais
- NPCs com diálogos condicionais e árvores de interação
- Sistema de áudio (Background + Efeitos Sonoros) com suporte a AudioContext
- Salvamento automático em localStorage com compressão de dados (LZ-String)
- Suporte a PWA (instalável como aplicativo)
- Modo multiplayer em desenvolvimento (pasta `online/`)
- UI responsiva com suporte a mobile (touch controls)

### Qual é o escopo do projeto?

O escopo atual abrange:

- **Exploração**: jogador navega por um grid 2D com tiles de colisão, portas condicionais e eventos de cena
- **Batalha**: combate em tempo real contra NPCs com diferentes dificuldades (common, rare, epic, boss, legendary) e classes (easy, medium, hard, insano)
- **Missões (Quests)**: sistema de missões com progresso, recompensas (XP, itens, moedas), tipos história/secundárias/batalha/diárias/semanais
- **Inventário**: gerenciamento de itens coletados em mapa
- **Diálogo**: sistema de diálogo com fallback condicional baseado em estado do jogo (quests, items, flags, personagem)
- **Progressão**: stats do jogador (Força, Resistência, Sorte, Técnica, Espírito, Tenacidade, armadura física/mágica, escudo, vampirismo, vampirismo universal, reflexão, redução de cooldown) modificáveis por pontos de nível, equipamentos, títulos e classe
- **Vampirismo**: existem dois modelos, e a diferença é _quais golpes pagam_. O **vampirismo** normal cura só a partir do **ataque básico**; o **vampirismo universal** cura a partir de qualquer dano que o **próprio jogador** cause — básico, dash, habilidades ativas (Genki Dama, I Am Atomic, Gran Rey Cero, Laser Vastolord, Killer Queen, Explosão de Stacks, Expansão de Domínio) e reflexão de dano. Nenhum dos dois paga por dano de terceiro: ticks de DoT, dano de pet e de aliados não são golpes do jogador. Todo caminho de dano do jogador converte dano em cura por uma regra única (`applyVampirism`). Enquanto a **Forma Vastolord** do marshadow está ativa, ele ganha **+10% de vampirismo universal** (soma ao de equipamento); no despertar da forma, o grito empurra os inimigos num raio de 200px — quanto mais perto, mais longe, até 200px.
- **Salvamento**: save automático com múltiplas chaves em localStorage
- **Configurações**: dificuldade, volumes de áudio, velocidade de diálogo
- **Indicador de missões**: seta dourada apontando tiles de saída que levam à missão ativa + "!" amarelo sobre NPCs relevantes

### Quem são os atores do sistema?

| Ator              | Descrição                                                                             |
| ----------------- | ------------------------------------------------------------------------------------- |
| **Jogador**       | Usuário que controla o personagem principal no mundo do jogo                          |
| **NPC**           | Personagens não jogáveis que interagem via diálogo, batalha ou entrega de itens       |
| **Sistema**       | Motor do jogo que gerencia cenas, eventos, transições, salvamento e lógica de negócio |
| **Administrador** | Desenvolvedor que mantém o código e dados do jogo                                     |

### Quais são as premissas?

1. O jogo funciona exclusivamente no navegador (client-side)
2. Não há backend persistente — todos os dados são armazenados em localStorage
3. O jogo depende de assets estáticos (imagens, áudios) servidos via público
4. A conexão com a internet é necessária apenas para carregamento inicial e funcionalidades multiplayer futuras
5. O grid é fixo em 17×13 tiles, com TILE_SIZE calculado dinamicamente por viewport
6. O sistema de roteamento é hash-based (HashRouter) para compatibilidade com GitHub Pages

---

## 3. REQUISITOS

### 3.1 Requisitos Funcionais

| ID   | Requisito                                                                                                                                       | Prioridade |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| RF01 | O jogador deve se movimentar pelo grid em 4 direções (cima, baixo, esquerda, direita)                                                           | Alta       |
| RF02 | O jogador deve interagir com NPCs e objetos ao pressionar o botão de ação                                                                       | Alta       |
| RF03 | O sistema deve detectar tiles de transição e navegar entre cenas                                                                                | Alta       |
| RF04 | O sistema deve suportar tiles com rota condicional baseada em estado de missões                                                                 | Alta       |
| RF05 | O jogador deve poder entrar em batalha contra NPCs                                                                                              | Alta       |
| RF06 | O sistema de batalha deve suportar ataques, habilidades especiais e sistema de cooldown                                                         | Alta       |
| RF07 | O sistema deve gerenciar HP do jogador (HP = 90 + stats.hp × 10)                                                                                | Alta       |
| RF08 | O sistema de missões deve permitir receber, progredir e concluir missões                                                                        | Alta       |
| RF09 | O sistema deve gerar missões diárias e semanais automaticamente                                                                                 | Alta       |
| RF10 | O jogador deve poder coletar e gerenciar itens no inventário                                                                                    | Alta       |
| RF11 | O sistema de diálogo deve exibir falas com nome e avatar                                                                                        | Alta       |
| RF12 | O sistema de diálogo deve suportar ramificações condicionais baseadas no estado do jogo                                                         | Alta       |
| RF13 | O jogador deve poder abrir um menu de configurações durante o jogo                                                                              | Média      |
| RF14 | O sistema deve permitir ajustar volume de SFX e BGM separadamente                                                                               | Média      |
| RF15 | O sistema deve permitir ajustar a velocidade do diálogo (rápido, normal, devagar)                                                               | Média      |
| RF16 | O sistema deve salvar automaticamente o progresso ao mudar de cena                                                                              | Alta       |
| RF17 | O sistema deve restaurar a posição do jogador ao retornar a uma cena visitada                                                                   | Média      |
| RF18 | O sistema de áudio deve tocar BGM de fundo por cena e SFX para ações                                                                            | Alta       |
| RF19 | O sistema deve exibir um indicador visual (seta + "!") para missões ativas quando habilitado                                                    | Baixa      |
| RF20 | O jogador deve poder alternar o indicador de missões nas configurações                                                                          | Baixa      |
| RF21 | O jogo deve funcionar como PWA (instalável, service worker)                                                                                     | Média      |
| RF22 | O jogador deve poder selecionar e trocar de personagem                                                                                          | Média      |
| RF23 | O sistema deve suportar classes de jogador (fracote, idiota, amostradinho): −10% de recarga das habilidades, −20% de dano recebido e +10% de dano causado | Média      |
| RF24 | O sistema de batalha deve suportar 3 variantes de projéteis NPC: comum, pull (com atração) e rain (chuva de lanças)                             | Alta       |
| RF25 | O sistema deve suportar um puzzle de Pandemônio (quebra-cabeça) para progressão de história                                                     | Baixa      |
| RF26 | O sistema deve exibir um overlay de mapa ao pressionar o modo mapa                                                                              | Baixa      |
| RF27 | O sistema deve aplicar o multiplicador elemental (média geométrica da multi-tipagem) em todo caminho de dano                                    | Alta       |
| RF28 | A tipagem elemental do personagem é fixa do início ao fim do jogo (sem progressão por nível)                                                    | Média      |
| RF29 | O menu de Status deve listar as tipagens elementais do personagem                                                                               | Média      |
| RF30 | Toda criatura em batalha (player, NPC, summons, aliados e pets) tem armadura física e mágica separadas                                          | Alta       |
| RF31 | Todo golpe declara sua natureza (físico, mágico ou verdadeiro); não declarado significa físico                                                  | Alta       |
| RF32 | Dano verdadeiro ignora qualquer armadura                                                                                                        | Alta       |
| RF33 | A armadura é aplicada antes do multiplicador elemental                                                                                          | Alta       |
| RF55 | Andar contra o limite da arena toca uma animação de esforço (o corpo comprime contra a parede); o Natsuki usa a pose de mãos espalmadas | Alta |
| RF34 | O menu de Status distribui 5 stats primários — Força, Resistência, Sorte, Técnica e Espírito — e cada um lista os status derivados que ele move | Alta       |
| RF35 | A vida máxima é derivada da Resistência (não existe mais stat primário de HP)                                                                   | Alta       |
| RF36 | O golpe de habilidade físico escala com Técnica e o mágico com Espírito, derivados da natureza do golpe                                         | Alta       |
| RF37 | O menu de Status mostra, sob cada stat, quanto o próximo ponto move cada status derivado                                                        | Alta       |
| RF38 | Sorte governa Crítico, Chance de esquiva e a chance de drop extra                                                                               | Média      |
| RF39 | Espírito aumenta a energia máxima                                                                                                               | Média      |
| RF40 | existe status de redução de cooldown, concedível por Técnica, equipamento e títulos                                                             | Alta       |
| RF41 | A redução de cooldown tem retorno decrescente e nunca passa de 90%                                                                              | Alta       |
| RF42 | A redução de cooldown vale para as habilidades ativas do personagem (não para o ataque básico, nem para cooldowns de NPC, item ou chest)        | Alta       |
| RF43 | No modo online, um jogador pode chamar outro pro x1 escolhendo melhor de 1, 3 ou 5; o convidado vê o formato e aceita ou recusa                 | Alta       |
| RF44 | No duelo cada jogador controla o próprio personagem, com ataque básico, habilidades, summons e pet acertando o oponente                         | Alta       |
| RF45 | O duelo mostra o placar da série, o round atual e, no fim, vitória/derrota com as opções Revanche e Sair                                        | Média      |
| RF46 | A revanche só começa quando os dois jogadores pedem                                                                                             | Média      |
| RF47 | No co-op 2v1, quem cai vira espectador; a derrota só acontece quando os dois jogadores caem                                                     | Alta       |
| RF56 | No menu Multiplayer, clicar no ícone de um amigo (ou no nome, em Guilda e Ranking) abre o perfil público: níveis por personagem, tempo de jogo e posição no ranking do servidor | Alta |
| RF49 | Ao interagir com outro jogador, o menu inclui "Luta amistosa": mesmo formato do x1, mas os dois lutam com status de personagem NV.100 e todas as habilidades/liberações de nível disponíveis, independentemente do nível salvo | Alta |
| RF50 | Escudo do Babidi: bloqueando com medidor de block disponível, projétil comum volta para o NPC e causa o dano base dele, reduzido pela armadura do próprio NPC | Alta |
| RF51 | Sprites do Samuel em batalha: cada arma do grimório usa o próprio conjunto de poses (`inFight/Diane`, `inFight/Guts`, `inFight/Escanor`); pose que a arma não tem cai no idle dela | Alta |
| RF52 | Invocação do grimório do Samuel: ele golpeia o ar com a arma que está na mão, o grimório surge na ponta do golpe e a arma troca no fim da animação (500ms). Entre uma troca e outra há 6 s de recarga | Alta |
| RF53 | Fúria do Samuel (espada do Guts): sobe ao acertar (+4) e ao apanhar (+8) e rende até +50% de dano e armadura; em 100 fecha a Armadura de Berserker por 15s, com 3x de ataque, defesa e velocidade. O dano recebido nesse tempo é guardado e cai todo de uma vez quando ela abre; o grimório fica travado enquanto isso | Alta |
| RF54 | Em sala online o menu de batalha não pausa a luta e nenhuma habilidade congela ou desacelera o mundo, exceto a Expansão de Domínio; o hitstop de impacto e as passivas de sobrevivência continuam iguais | Alta |
| RF57 | Camy Kaze e Levi escolhem até três elementos num seletor que pausa a batalha e exige confirmação; o primeiro define o kit de magias | Alta |
| RF58 | Cada elemento oferece um kit próprio de magias pagas em mana; a Necromancia invoca, uma vez por batalha, o último monstro cuja alma foi capturada | Alta |
| RF59 | Toda magia de dano aplica a propriedade do elemento usado: queimadura, lentidão, paralisia e velocidade, medo/confusão/cegueira, pedras e dano extra, empurrão, congelamento, cura com cegueira ou dreno com raízes | Alta |
| RF60 | Cada magia dos magos acumula carga sozinha em três barrinhas, um nível a cada 5s até o nível 3 (15s); usar gasta toda a carga, e o nível aumenta dano, tamanho, chance de status e custo de mana | Alta |
| RF61 | Fundir elementos soma as propriedades deles nas magias do kit principal e encarece a mana em 0,75x por elemento extra (1,75x com dois, 2,5x com três) | Alta |
| RF62 | A Yra tem uma habilidade só, "Preparar", que abre os selos Conjurar, Derramar, Focar e Misturar. Escolher um deles a faz canalizar, assumir a pose do selo e lançar a magia: lâminas em leque, jato que empurra, prisão no inimigo mais próximo ou, em Misturar, um segundo par de selos (Canalizar abre um portal, Conjurar cria um vórtice que arremessa o inimigo para cima e causa dano, Preparar cria um clone de sombra). A mana só é cobrada quando a magia sai | Alta |
| RF63 | O portal da Yra abre onde ela está; com dois abertos, quem entra em um (ela, inimigos, aliados, pet e projéteis) sai no outro e só volta a atravessar depois de sair do portal. Cada travessia cura a Yra em 4% da vida máxima. Um terceiro portal substitui o mais antigo, e os portais somem no fim da luta | Alta |
| RF64 | O ataque básico da Yra arremessa uma lâmina de água (`blades/blade.webp`) na pose `stamps/mix.webp`: ela segue reta, na direção em que a Yra olha, até acertar o primeiro inimigo ou sair da arena, e causa o dano básico na colisão | Alta |
| RF65 | Com a espada do Guts na mão, o Samuel tem três habilidades pagas em stamina: Corte Aéreo (dois golpes e um corte que se move e fere como o Gran Rey Cero), Investida Sombria (avança, escurece até sumir e reaparece nas costas do inimigo mais próximo; 1,2x o básico e 1,5x a chance de crítico) e Estocada (1,5x o básico em quem está logo à frente) | Alta |
| RF66 | Com a espada do Guts, a Expansão de Domínio do Samuel é o Eclipse: enquanto aberto (abertura de 1 s + os 15 s da armadura), todos os inimigos sofrem sangramento e confusão, e a Armadura de Berserker fecha ao fim da abertura com a fúria em qualquer ponto. O grimório fica travado enquanto isso | Alta |
| RF67 | Com o machado do Escanor, a Expansão de Domínio do Samuel é o Sol Cruel: enquanto o fundo se forma ele invoca (`invokSunEscanor`), um sol com 2,5x a altura dele nasce sobre a cabeça e, na sentença (`sentenceEscanor`), voa até o inimigo principal. O impacto dá um clarão na tela, mata e troca o inimigo por cinzas (`ashes`), ou tira 35% da vida máxima de chefe para cima (como o Mugetsu). O mundo fica parado durante a cena; boss com outra fase volta nela | Alta |
| RF68 | A Expansão de Domínio do SrGuaxinim (12 s) pisca o fundo com o `expansion.webp` por 1 s, some com a arte aos 2 s e deixa o fundo da batalha em tons de cinza até fechar. Daí em diante nasce um carrinho-bomba a cada 300 ms, alternando esquerda e direita e sempre fora da tela; ele corre até o inimigo principal, para sem ocupar o lugar de outro, pisca por 0,5 s e explode em área (0,5x o ataque básico, sem render carga). O mundo não para. Custa 50 de Energia espiritual | Alta |
| RF83 | Stray Cat do SrGuaxinim (nv. 10): a Killer Queen solta 3 bolhas da barriga, uma a cada 260 ms. Cada uma persegue um inimigo (repetindo o alvo se houver menos de três), estoura ao encostar em qualquer um e causa 1x o ataque básico em área de 120 px. Recarga de 16 s; custa 25 de Energia espiritual e não trava o jogador | Média |
| RF69 | O som de ataque do personagem só toca em ataque básico que acerta um inimigo; dano de habilidade não o dispara (o ORA do SrGuaxinim é o ataque básico dele e conta) | Média |
| RF70 | Dentro do Machine Gama, a bomba, a rede e o Modo Tóxico do Babidi somem da barra de habilidades e dos atalhos; voltam quando ele retorna à própria forma | Alta |
| RF71 | O ataque básico do Machine Gama é só a rajada de mísseis que sai da cabeça dele: não abre portal nem dispara junto o ataque básico do Babidi | Alta |
| RF72 | Andando ou correndo no chão o personagem não ataca: o ataque básico só sai parado (`idle`), e continua valendo no ar, mesmo em movimento | Alta |
| RF73 | Clone de sombra da Yra (Preparar > Misturar > Preparar): por 10 s um clone anda até perto do inimigo mais próximo e arremessa uma lâmina de água por segundo (0,5x o ataque básico, sem render carga). Os inimigos não miram nele, ele não atravessa portais, e um clone novo substitui o anterior | Alta |
| RF74 | Agricultor: com a enxada equipada, o canteiro da entrada rende a melhor planta do nível do jogador (uma a cada 5 níveis, do 0 ao 155), a sobra e, com sorte, a forma rara; 3 s entre colheitas | Média |
| RF75 | Na primeira exploração o jogo ensina a andar e a interagir, com o texto do aparelho (teclado ou toque), uma vez por aparelho | Média |
| RF76 | Config → Batalha → Reduzir efeitos desliga tremor, clarões de tela cheia e ondas dos passos; sem escolha salva, segue a preferência do sistema | Média |
| RF77 | Convencer o Doofus Rick abre a sala dos portais. Ele aparece na entrada do colégio e também na quadra, porque a entrada sai do mapa depois do capítulo 1. Cada portal leva ao mapa de um mundo, com nível mínimo para entrar. Em cada mundo o Doofus Rick passa a missão de vencer o chefe que o conselho dos vilões pôs ali; o chefe conversa antes de lutar, a vitória fecha a missão na volta ao mapa, e ele aceita revanche | Média |
| RF78 | Ao entrar num portal há 15% de chance de sair dele o "Eu", cópia do personagem atual vinda de um universo destruído. Depois da conversa começa a luta (`/battle/eu`), no nível do jogador. Ele usa as habilidades do próprio personagem (`data/npc/mirrorMoves.ts`), anuncia cada uma e dá 0,75 s de aviso vermelho antes | Média |
| RF84 | A Cidadela é o mundo Rick and Morty (`/mundo/rick-and-morty`), com três passagens: Corredor das Cápsulas, Gabinete da Cidadela e Janela do Tempo. Um Rick pede o resgate do Babidi: vencer o Evil Morty e abrir a cela desbloqueia o personagem. Com o Babidi, o mesmo Rick passa a missão da cápsula, que leva ao pântano do Rick Tóxico e do Morty Tóxico | Alta |
| RF85 | Na Janela do Tempo, os dois corvos pedem três penas espalhadas pela Cidadela. Elas aparecem uma por vez, e cada uma diz onde está a próxima. Entregues, os corvos viram montaria do personagem atual; os outros personagens os recebem voltando lá | Média |
| RF86 | Vencido o Rick Tóxico, a água do lago do Pântano Tóxico limpa e o personagem pode se purificar: +50 em todos os status, uma vez por personagem | Média |
| RF87 | Com o Evil Morty vencido, sair da Cidadela e voltar põe o Doofus Jerry no comando do gabinete. Ele usa a Portal Gun na luta: some por 0,65 s e reaparece atrás do jogador. Vencê-lo dá a Portal Gun; com a mochila cheia, ela espera uma conversa com ele, que também entrega outra a quem a perdeu | Alta |
| RF88 | A Portal Gun, usada pela mochila na exploração, lista os lugares já visitados. O portal do escolhido abre no tile à frente do jogador, e andar até ele leva ao lugar. O tile precisa estar livre. Lugar da escola com variantes leva à última visitada; lutas, a entrada do colégio e a Mente do Gato não aparecem | Alta |
| RF89 | O Gato Falante, na praça da Cidadela, passa a missão de entrar na mente dele: 5 s de cenários, fundos de batalha e expansões de domínio sorteados a cada 5 ms (a tela mostra um por quadro). Ao fim, todo ponto gasto em status volta para ser distribuído. A viagem pode ser repetida. Antes de entrar há aviso de epilepsia fotossensível e a opção sem piscar, a única com Reduzir efeitos ligado | Alta |
| RF79 | A trilha no canto esquerdo da quadra leva à Barragem, onde se pesca de vara equipada, da margem ou do píer. O resultado sai em 2 a 7 s: peixe do nível do Pescador, um monstro (Peixe Faminto ou Leviathan) que começa a luta, ou o pet Crocodilo. Andar recolhe a linha e perde a isca. As iscas saem da terra fofa e são escolhidas no balde | Média |
| RF80 | No menu de pets, o jogador alimenta o pet com comidas, peixes e colheitas da mochila. Cada unidade é gasta e vira XP da estrela selecionada; a forma rara rende 4 vezes mais. No nível máximo o pet recusa | Média |
| RF81 | A tela inicial tem Continuar (com save, lugar, nível e tempo de jogo), Novo jogo, Multiplayer, Configurações e Créditos. Novo jogo usa o primeiro save vazio e nunca apaga outro; com os oito ocupados, abre a tela de saves. Continuar nunca abre uma luta nem o treino: durante a luta o save guarda a cena de antes | Alta |
| RF82 | Configurações, Acessibilidade: tamanho do texto (100, 115 ou 130%), alto contraste, reduzir efeitos e troca de teclas. Escolher a tecla de outra ação troca as duas; setas, Enter, Esc e os números não mudam. As dicas mostram a tecla escolhida | Média |
| RF48 | Após obter o Mapa Escolar, o jogo mantém no canto superior direito um mini-mapa da cena com paredes, entradas, NPCs e a posição do jogador, ajustável por botões circulares de − e + | Média      |

### 3.2 Requisitos Não Funcionais

| ID    | Requisito            | Descrição                                                                         |
| ----- | -------------------- | --------------------------------------------------------------------------------- |
| RNF01 | Desempenho           | O jogo deve manter 60 FPS em dispositivos móveis modernos                         |
| RNF02 | Compatibilidade      | Deve funcionar nos navegadores Chrome, Firefox, Edge e Safari (últimas 2 versões) |
| RNF03 | Responsividade       | A interface deve se adaptar a orientações portrait e landscape em mobile          |
| RNF04 | Acessibilidade       | Deve suportar navegação por teclado (setas + Enter + L)                           |
| RNF05 | Persistência         | O progresso do jogador deve persistir entre sessões via localStorage              |
| RNF06 | Tipagem              | Todo o código deve ser escrito em TypeScript strict mode                          |
| RNF07 | Performance de build | O bundle deve ser otimizado com code-splitting (lazy loading de páginas)          |
| RNF08 | Offline-first        | O jogo deve funcionar offline após o primeiro carregamento (PWA)                  |

### 3.3 Regras de Negócio

| ID   | Regra                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RN01 | O jogador só pode atravessar tiles de transição se atender às condições da rota (ex: ter determinada missão ativa)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| RN02 | Missões diárias resetam diariamente; missões semanais resetam semanalmente                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| RN03 | O HP máximo do jogador é calculado como `90 + stats.hp × 10`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| RN04 | NPCs de batalha possuem dificuldade categorizada: common, rare, epic, boss, legendary                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| RN05 | A dificuldade do jogo (easy, medium, hard) modifica parâmetros de batalha                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| RN06 | Uma missão só pode ser concluída quando `progress >= counter`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| RN07 | Não é possível ter a mesma missão mais de uma vez na lista                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| RN08 | Recompensas de missões podem ser XP, itens, moedas ou hyperCoins                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| RN09 | O personagem do jogador é definido no início da partida e pode ser trocado                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| RN10 | O sistema de áudio usa AudioContext para sincronização de volume global                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| RN11 | A posição do jogador em cada cena é salva e restaurada ao retornar                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| RN12 | Eventos de cena são processados em pipeline via `runSceneEvents()`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| RN13 | O projétil do tipo "pull" atrai o jogador em direção ao NPC                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| RN14 | O projétil do tipo "rain" cria uma chuva de lanças com tempo de aviso                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| RN15 | Toda criatura declara sua tipagem elemental; NPC sem entrada cai em `Normalis`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| RN16 | Não existe raça: tipagem elemental é o único eixo de diferença entre criaturas                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| RN17 | Todo caminho que resolve dano lê a tipagem em `getCharacterElementTypes` (uma única função, sem versão paralela)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| RN18 | A tipagem do personagem não muda com o nível                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| RN19 | O multiplicador elemental com multi-tipagem é a média geométrica dos pares avaliados, não o produto                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| RN20 | Status é aplicado em um único ponto (`applyPlayerStatus`), valendo para qualquer fonte                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| RN21 | Personagem novo não entra no jogo sem tipagem elemental declarada (trava de compilação)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| RN22 | A redução de armadura tem um único ponto (`CombatService.applyArmor`) para todo caminho de dano                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| RN23 | `StatBlock.armor` alimenta as duas colunas; `physicalArmor`/`magicalArmor` são o excedente de blindagem parcial                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| RN24 | A natureza do golpe vem do dado: `ActiveAbility.damageType` lido por `getAbilityDamageType`, `Projectile.damageType` para NPC, `PetSkillEffect.damageType` para pets                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| RN25 | O medidor de block consome o golpe bruto e projeta as duas colunas num número (`getBlockArmor`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| RN26 | A armadura de um summon é resolvida no spawn e guardada em `SummonedNpc.armor` (inclusive no frame de rewind)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| RN28 | A soma bruta de CDR passa por `raw * 100 / (100 + raw)` com teto de 90%; `applyCooldownReduction` aplica a curva internamente para nenhum call site converter errado                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| RN29 | A natureza do golpe de habilidade decide o stat que o escala: `magical` lê Espírito, o resto lê Técnica — a mesma decisão que escolhe a coluna de armadura furada                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| RN30 | `STATS` é a única fonte de ordem do menu; `STAT_EFFECTS` é indexado por `StatPrimaryKey`, então stat novo não compila sem efeito declarado                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| RN31 | O level up sobe Força, Resistência, Espírito e Tenacidade; Sorte e Técnica ficam de fora por alimentarem curvas não-lineares                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| RN32 | Save antigo migra em `normalizeProgress`: `hp` vira Resistência e `intelligence` vira Técnica **e** Espírito, sem nerf de nenhuma build existente                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| RN33 | Vida e armadura não são somadas em dobro: o bônus de equipamento de armadura mora em `getTotalArmor`, não no bônus somado                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| RN27 | Nenhum golpe de NPC ou de habilidade declara `"true"`; a Expansão de Domínio declara a natureza no dado mas tira uma fração fixa da vida (`getDomainExecute`: tudo até épico, 35% da vida máxima de chefe para cima). O único uso de dano verdadeiro é o PvP: o dano chega ao defensor já reduzido pela armadura dele (aplicada no funil do atacante), então entra como `"true"` para não ser reduzido duas vezes                                                                                                                                                                                                                                                                                                                                                                                                                         |
| RN34 | O "special" universal saiu do jogo: só SrGuaxinim (`KillerQueenButton`) e Laricell (`StackExplosionButton`) têm habilidade ativa própria, com cooldown de 20s reduzido pela CDR; `g`/`Tab` abrem a BattleNavbar e o gear de config saiu do HUD de batalha                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| RN35 | A barra da Expansão de Domínio vai de 0 a 40: ataque básico rende +1, uso de habilidade rende +5 (habilidade utilitária — sem dano e de uso contínuo, como o blink do natsuki no O Abençoado e o teleporte da Instância do ematron — rende só +1), cada 1% do HP máximo perdido rende 1% da barra (cumulativo, inclusive se o jogador se curar depois; quem entra ferido já carrega a diferença) e o uso da Expansão consome as 40 cargas — errar golpe não zera a barra. O Deliciômetro só aparece na HUD, e o som de carga cheia só toca, com a Expansão liberada (nível 50)                                                                                                                                                                                                                                                                                                                    |
| RN36 | A Expansão de Domínio é universal: todo personagem tem botão (`DOMAIN_EXPANSIONS`); o marshadow roda o mugetsu bespoke (`kind: "mugetsu"`) e os demais o burst de dano especial em área (`kind: "burst"`), sem intro de background (só marshadow e Natsuki tem arte)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| RN37 | Todo NPC declara seus quatro multiplicadores de status (`NPC_STATUS_MULTIPLIERS` em `data/npc/statusMultipliers.ts`: dano, armadura física, armadura mágica e vida) sobre o status calculado por nível × classe × dificuldade; tabela exaustiva (NPC novo não compila sem entrada) e valor padrão 1.0 — o ajuste fino é manual, por NPC                                                                                                                                                                                                                                                                                                                                                                                                                         |
| RN38 | O ataque básico do babidi é um projétil (`energyAttack.webp`) disparado da mão: uma mão por vez em sequência alternada (`leftHandAttack`/`rightHandAttack`) ou as duas (`bothSidesAttack`, dois projéteis, um por lado) quando há inimigos vivos em cada lado do player; o golpe só causa dano na colisão do projétil com o primeiro alvo atingido (NPC principal via `playerHit` com bypass de alcance/cooldown; summons pelo pipeline de dano básico), o cooldown é consumido no disparo e o projétil some no impacto ou ao sair da arena                                                                                                                                                                                                                      |
| RN39 | A "Energia Dimensional" do babidi finca até dois portais (deitado no chão, em pé ou suspenso) que formam um par: quem entra num sai no outro — player, NPC principal, summons, aliados, pet e projéteis; o portal deitado é um buraco no chão, então andar com os pés na linha ou cair entra, mas pular por cima escapa; na travessia pelo portal deitado o sprite afunda e a parte que passou da linha some da origem e reaparece saindo do portal par, e um portal de saída suspenso derruba a entidade até o chão; o portal de saída decide a direção do projétil (`getPortalExitDirection`): frontal mantém o rumo, terrestre cospe para cima e aéreo para baixo; "tentar novamente" na derrota zera os portais (o estado da habilidade sobrevive ao retry) |
| RN40 | Cada jogador é dono do próprio HP: no duelo o atacante calcula o golpe contra a armadura, HP máximo e tipagem do oponente e o defensor resolve parry, bloqueio e escudo |
| RN41 | Quem cai num round avisa a partida; os dois cair em até 0,7 s é empate (ninguém pontua). Vence a série quem chegar a maioria simples (1, 2 ou 3 rounds) |
| RN42 | Oponente que sai do duelo ou fica 4 s sem dar sinal antes de a série acabar perde por W.O.; sair depois da série decidida não muda o resultado |
| RN43 | O duelo é amistoso: não dá XP, loot, progresso de missão nem penalidade de derrota; o Rewind fica desligado e a Forma Vastolord (passiva) vale |
| RN44 | Companheiro de batalha (`BATTLE_COMPANIONS`, ex.: Netali ao lado da Marquesa nas Irmãs Planetárias) entra como summon com barra de vida própria; enquanto ele estiver vivo, o NPC principal com HP 0 fica caído e a troca de fase/vitória espera — a luta só avança quando os dois caem |
| RN54 | O ataque básico (exceto ematron, babidi, yra, natsuki e srGuaxinim, que têm básico próprio) é um combo de 3 instâncias: golpe leve numa postura (`attack1`), golpe leve em outra postura (`attack2`) e golpe pesado (`attack3`, 1,3x de dano, +15 pontos de chance de crítico e 3 s de sangramento no NPC principal quando o golpe conecta). O próximo press só avança a postura se vier até 2 s depois do anterior; passado isso, volta para a 1ª. Constantes em `data/battle/basicCombo.ts` |
| RN45 | O BattleOutro (animação de Clear, fala, retrato e sprites de vitória/derrota na arena) só acontece contra NPC alfa ou de classe boss, legendary, supreme ou omega; os demais confrontos vão direto para o modal de resultado, sem apresentação de outro. A ordem é sempre Clear → fala do NPC (retrato, texto e voz do lado dele) → fala do player → highlight (`CLEAR_MS`, `NPC_OUTRO_MS` e `PLAYER_OUTRO_MS` em `useBattleOutro`); cada fase espera a anterior, então os dois lados nunca trocam de sprite/fala no mesmo frame. Alfa tem fala própria em `NPC_ALFA_OUTRO_LINES` (a chave é o tipo base, como no nome) e herda a fala do NPC comum quando não houver. NPC com direito ao outro não desaparece no fade-out da morte: a arena troca para `victory.webp`/`defeat.webp` e mantém o sprite em cena, como o player faz |
| RN46 | O emote/taunt de batalha ("Provocar") não ocupa botão na barra de habilidades: é uma opção extra do menu flutuante de animações (canto superior direito), exibida somente enquanto a cena de batalha está montada e o personagem tem os sprites `idle2`/`idle3`; a regra de entrada continua em `useEmote` |
| RN47 | Enquanto o Punho Divergente do natsuki está ativo, os estados que têm arte em `inFight/habilities/divergentFist/` usam essa pasta (`idle`, `walk`, `run`, `preAttack`/`preKick`→`prePunch`, `attack`/`punch`/`kick`/`crit`/`blockAttack`/`fallingAttack`→`punch`); os demais estados (ex.: `jump`, `falling`, `blocked`) caem no sprite normal da pasta do estado em `inFight/`. O básico aplica dano no próprio press, então a pasta da habilidade continua travada até a animação de ataque terminar — a sequência `prePunch` → `punch` completa, sem voltar ao `attacks/attack.webp` no meio do golpe. O sprite do outro (`expressions/`) e o fallback por arquivo ausente têm precedência sobre a pasta da habilidade |
| RN48 | O Punho Divergente só é consumido — dano extra, empurrão e animação no inimigo — por um ataque básico (`isBasicAttack` em `BasicHitOptions`). `playerHit` é o funil compartilhado com habilidades, esferas e efeitos de campo; esses golpes não gastam a habilidade, não disparam o visual e não desligam o `divergentFistActive`, que continua armado para o próximo básico |
| RN49 | Pressão do NPC: de raro para cima, 5 ataques básicos seguidos fazem o NPC erguer a guarda por 0,4 s (segura até 12% da vida dele; um golpe mais forte a quebra) e devolver um golpe de 1,5x; de chefe para cima há também o golpe pesado a cada ~9 s, anunciado por 0,6 s, que tira 25% da vida máxima e aceita bloqueio, parry, dash ou recuo; com menos de 30% da vida o chefe ataca 25% mais rápido. Parry e atordoamento desarmam o que ele preparava |
| RN50 | Nenhum golpe de NPC tira mais de 35% da vida máxima do jogador de uma vez, em qualquer dificuldade. Ficam de fora a execução roteirizada, o dano acumulado da Armadura de Berserker e o PvP |
| RN51 | O nível do NPC acompanha o jogador só em dois casos: encontro aleatório nunca vem abaixo de 70% do nível do jogador, e chefe (ou acima) já derrotado volta com o maior entre o nível da história e 90% do nível do jogador. A primeira luta de cada chefe, o co-op, o treino e o PvP usam o nível fixo |
| RN52 | Perder custa 5 de fome e 5% das moedas do personagem (no máximo 200), mostrados na tela de derrota. PvP e treino não cobram |
| RN53 | Vencer sem levar golpe rende +50% de XP; com 3 parries ou mais, +25%. Só o maior vale, é do personagem (o pet recebe o XP normal) e tentar de novo zera a contagem |
| RN55 | Na primeira vez que cada aviso do NPC aparece (golpe comum, golpe pesado, agarrão, guarda, fúria), um toast de 7 s explica a cor e o que fazer (`data/battle/npcMoveHints.ts`). É do aparelho, não do slot |
| RN56 | A sala dos portais (`/portalroom/one`) é branca de propósito, sem piso nem minimapa. Tem 13 portais (`data/scene/portalWorlds.ts`), cada um com uma cor, um nível mínimo e um mapa em `/mundo/*`; o círculo azul devolve o jogador à cena de onde veio, e sair de um mundo volta para a sala. Nenhum portal abre luta direto: o chefe está dentro do mundo (`data/scene/worldChiefs.ts`), em `/battle/world/<id>` |
| RN57 | No Neimito o campo tem molas e pedras flutuantes. Três golpes derrubam uma pedra, e na fase 2 o pisão dele a refaz. A pedra pesada da fase 2 vale como parede até o fim da luta |
| RN58 | A fusão Maria Maria (fase 2 das Irmãs Planetárias) é luta de sobrevivência: nada a fere, a barra de vida é o relógio de 1 minuto e, ao zerar, ela quebra e o jogador vence |
| RN59 | O SSJ do Ematron dura 20 s e recarrega em 60 s; o Kaioken fica ligado até ser desligado. Os dois juntos multiplicam o dano por 2,5 |
| RN60 | Cada equipamento aceita uma carta de NPC, gasta ao encantar. Ela dá 1/10 dos próprios pontos (resistência vira armadura), e a mesma carta não entra em duas peças |
| RN61 | Conversar com o pet vale até 3 vezes por dia, e a escolha sobe ou desce a afinidade |
| RN62 | A loja da Bocaina paga metade do valor do Mercantil pelos itens vendidos |
| RN63 | A Instância do Ematron teleporta para onde a sombra estiver, inclusive no ar; de lá ele cai até o chão ou a plataforma embaixo |
| RN64 | Atacar até 200 ms depois de soltar o bloqueio ainda é contra-ataque (0,7× e empurrão). Com o bloqueio ainda pressionado, o personagem volta a defender quando o contra-ataque termina |
| RN65 | Parry é tocar a direção contrária a quem ataca até 120 ms antes do golpe (150 ms no toque; 90 ms no PvP para os dois). Só vale toque novo: segurar o recuo é fuga. Cada direção arma uma tentativa a cada 500 ms, então martelar não ajuda, e atacar ou bloquear não apara. O parry zera o golpe e trava quem bateu por 0,8 s; nos últimos 50 ms (70 ms no toque) é perfeito: trava por 1,5 s e o próximo básico nesse tempo causa 1,5×. No PvP não há perfeito nem trava. Segurar o ataque vira carga de energia após 250 ms no toque e 150 ms no teclado |
| RN66 | Na batalha o joystick exige 60% de inclinação e 35° para pular ou agachar; andar responde a partir de 25% do curso |
| RN67 | Todo golpe comum de NPC é anunciado por um brilho dourado de 360 ms com o pé firme (200 ms no Homem Mais Forte); golpe com preparo ou pulo próprio acende o mesmo brilho no fim. O intervalo entre dois golpes não muda. O golpe alcança 50 px além de onde foi preparado: recuar cedo escapa, tocar na hora apara. Brilho roxo é golpe que o parry não para (agarrão), e recuar já basta |
| RN68 | O Babidi começa bloqueado e abre pela flag `babidiUnlocked`. Save em que ele já tem nível acima de 1 ou algum XP continua com ele liberado, mesmo sem a missão. Personagem bloqueado não recebe XP compartilhado |
| RN69 | Pontos gastos = o que cada status passa da base: 1, mais os níveis ganhos nos status que sobem sozinhos, mais a purificação. O reset nunca tira o bônus do lago nem dá pontos a quem não gastou |

### 3.4 Restrições de Hardware

- Dispositivo com navegador web moderno (Chrome 90+, Firefox 90+, Safari 15+, Edge 90+)
- Conexão com internet para carregamento inicial (opcional após instalação PWA)
- Recomendado: tela mínima de 320px de largura para mobile
- Áudio funcional para experiência completa

### 3.5 Restrições de Software

- O jogo executa exclusivamente no navegador (client-side rendering)
- Utiliza React 19 com TypeScript 5.9
- Build system: Vite (rolldown-vite)
- Roteamento: React Router 7 com HashRouter
- Ícones: lucide-react
- Compressão: lz-string para localStorage
- Sem dependência de backend (exceto funcionalidades multiplayer futuras)
- Service worker gerado por vite-plugin-pwa

### 3.6 Casos de Uso

| UC   | Nome                  | Ator Principal    | Descrição                                                                              |
| ---- | --------------------- | ----------------- | -------------------------------------------------------------------------------------- |
| UC01 | Movimentar Jogador    | Jogador           | Navegar pelo grid usando teclado ou controles touch                                    |
| UC02 | Interagir com NPC     | Jogador           | Pressionar botão de ação para iniciar diálogo com NPC                                  |
| UC03 | Atravessar Porta      | Jogador           | Pisar em tile de transição para mudar de cena                                          |
| UC04 | Iniciar Batalha       | Jogador / Sistema | Encontrar NPC hostil e entrar em modo de combate                                       |
| UC05 | Atacar em Batalha     | Jogador           | Pressionar botão de ataque durante batalha                                             |
| UC06 | Usar Habilidade Ativa | Jogador           | Acionar a habilidade própria do personagem pelo botão no HUD (cooldown de 20s com CDR) |
| UC07 | Receber Missão        | Jogador / NPC     | Interagir com NPC que concede uma missão                                               |
| UC08 | Progredir Missão      | Sistema           | Sistema atualiza progresso da missão ao cumprir objetivo                               |
| UC09 | Coletar Item          | Jogador           | Interagir com tile que contém um item coletável                                        |
| UC10 | Abrir Menu            | Jogador           | Abrir menu de configurações durante o jogo                                             |
| UC11 | Ajustar Volume        | Jogador           | Modificar volume de SFX e BGM nas configurações                                        |
| UC12 | Salvar Jogo           | Sistema           | Save automático ao mudar de cena ou rota                                               |
| UC13 | Visualizar Mapa       | Jogador           | Alternar para overlay de mapa da cena atual                                            |
| UC14 | Ajustar Mini-mapa     | Jogador           | Usar os botões circulares − e + para reduzir ou ampliar o mini-mapa persistente         |

### 3.7 Diagrama de Classes

```
┌──────────────────────┐        ┌──────────────────────┐
│       Player         │        │         NPC          │
├──────────────────────┤        ├──────────────────────┤
│ - gridX: number      │        │ - gridX: number      │
│ - gridY: number      │        │ - gridY: number      │
│ - direction: Dir     │        │ - src: string        │
│ - character: CharId  │        │ - interaction?: fn   │
│ - state: PlayerState │        └──────────┬───────────┘
│ - mode: PlayerMode   │                   │
│ - x, y: number       │        ┌──────────┴───────────┐
│ - hp, stats: StatBk  │        │   SceneNPCData       │
└──────────┬───────────┘        └──────────────────────┘
           │
           │ 1                    ┌──────────────────────┐
           │                      │       Quest          │
           ▼                      ├──────────────────────┤
┌──────────────────────┐          │ - id: string         │
│      Inventory       │          │ - name: string       │
├──────────────────────┤          │ - type: QuestType    │
│ - items: Item[]      │          │ - counter: number    │
│ + addItem()          │          │ - progress: number   │
│ + removeItem()       │          │ - completed: bool    │
│ + hasItem()          │          │ - claimed?: bool     │
└──────────────────────┘          │ - rewardsType        │
                                  │ - rewards: number    │
┌──────────────────────┐          └──────────────────────┘
│      SceneConfig     │
├──────────────────────┤         ┌──────────────────────┐
│ - id: SceneId        │         │     SceneTile        │
│ - map: number[][]    │         ├──────────────────────┤
│ - tiles: SceneTile[] │         │ - x, y: number       │
│ - npcs: SceneNpc[]   │         │ - route?: string     │
│ - plates: ScenePlate │         │ - getRoute?: fn      │
│ - audio: AudioConfig │         │ - requiredQuest?: Id │
│ - events: SceneEvent │         └──────────────────────┘
└──────────────────────┘

┌──────────────────────┐         ┌────────────────────── ┐
│    Projectile        │         │   GameControlsLayer   │
├──────────────────────┤         ├────────────────────── ┤
│ - variant: string    │         │ - onUp/Down/Left/Right│
│ - x, y: number       │         │ - onConfirm/Cancel    │
│ - startX/Y: number   │         │ - blockGlobalOpen     │
│ - createdAt: number  │         └────────────────────── ┘
         ▲
         │
         ├── ProjectileCommon
         ├── ProjectilePull (pullTargetX)
         └── ProjectileRain (spears, warningDuration)
```

---

## 4. PROTÓTIPOS DE INTERFACE

O jogo utiliza renderização posicional absoluta sobre um container central. Abaixo estão descritos os principais componentes de interface:

### Tela de Exploração (ExploreScene)

```
┌─────────────────────────────────────────────┐
│  ┌───────────────────────────────────────┐  │
│  │  [NPC]    [▲]    [NPC]               │  │
│  │                                       │  │
│  │       [!]                             │  │
│  │    [NPC]              [Placa]         │  │
│  │                                       │  │
│  │              [Jogador]                │  │
│  │                                       │  │
│  │                    [PORTAL]           │  │
│  └───────────────────────────────────────┘  │
│                                             │
│         [Diálogo / Popup]                    │
│                                             │
└─────────────────────────────────────────────┘
```

**Elementos:**

- **Grid 17×13** com TILE_SIZE responsivo
- **NPCs**: sprites 1.7× tile size com z-index 9
- **Jogador**: sprite central controlado por input
- **Indicador de missão**: seta dourada (▲) pulsando acima do tile de saída relevante
- **Badge de NPC**: "!" amarelo pulsando acima de NPCs que dão continuidade à missão ativa
- **Placas**: mensagens informativas ao interagir
- **Popups**: notificações temporárias no centro da tela

### Tela de Batalha (BattleScene)

```
┌─────────────────────────────────────────────┐
│  [NPC inimigo]   HP: ████████░░             │
│                                             │
│         [Projéteis]   ← ou ↓ ou ☇           │
│                                             │
│  [Jogador]   HP: ██████████░░               │
│                                             │
│  [Deliciômetro] ██████░░░░                  │
│                                             │
│  [ATK] [SPL] [DEF] [ITEM]                   │
└─────────────────────────────────────────────┘
```

**Elementos:**

- Barra de HP do jogador e do NPC
- Deliciômetro / barra da Expansão de Domínio (0–40; ataque +1, habilidade +5, habilidade utilitária +1, 1% da barra por 1% do HP máximo perdido, uso da Expansão consome tudo)
- Projéteis animados (comum, pull com seta de atração, rain com aviso de área)
- Botões de ação: ataque, defesa, item, habilidades ativas (cooldown 20s) e Expansão de Domínio
- Tela de transição ao entrar/sair de batalha

### Menu de Configurações (Config)

Acesso pelo gear da navbar de exploração ou pelo menu de pausa (Escape). Em
batalha não há gear fixo no HUD: `g`/`Tab` abrem a BattleNavbar, que também
dá acesso às configurações.

```
┌─────────────────────────────────────────────┐
│  Dificuldade: [EASY] [MEDIUM] [HARD] [🔒]  │
│         ▼                                    │
│  Efeitos Sonoros: 70                         │
│  ████████████████████░░░░                    │
│                                             │
│  Música de Fundo: 50                        │
│  ██████████████░░░░░░░░░░                  │
│                                             │
│  Velocidade do Diálogo: NORMAL              │
│  [RÁPIDO] [NORMAL] [DEVAGAR]                │
│                                             │
│  Indicador de Missões: ON                   │
│                                             │
│  Ver Tutorial                               │
│                                             │
│  [Instalar App]                              │
└─────────────────────────────────────────────┘
```

### HUD do Jogador (Explore)

```
┌─────────────────────────────────────────────┐
│  [Menu]                    [Mapa] [Config]  │
│                                             │
│           (área do jogo)                     │
│                                             │
│  Joystick virtual (mobile) / D-pad (opção)  │
└─────────────────────────────────────────────┘
```

### Overlay de Mapa (MapOverlay)

```
┌─────────────────────────────────────────────┐
│                                             │
│     ░░▓▓░░░░▓▓░░░░░░▓▓░░░░                 │
│     ░░▓▓░░░░▓▓░░░░░░▓▓░░░░                 │
│     ░░░░░░[🧑]░░░░░░░░░░░░                 │
│     ▓▓▓▓░░░░░░▓▓▓▓▓▓░░░░░░                 │
│                                             │
│            Pressione L para sair             │
└─────────────────────────────────────────────┘
```

### Mini-mapa persistente (Mapa Escolar)

Depois de Jailson entregar o `jorjao_map`, toda cena de exploração passa a
mostrar no canto superior direito um mini-mapa da cena atual. Ele desenha as
paredes do mapa de colisão, as entradas (`tiles` com rota), os NPCs visíveis e
a posição do jogador. Dois botões circulares (− e +) controlam o zoom; o nível
escolhido fica no `localStorage` (`minimap_zoom`) e o mapa continua aparecendo
nas cenas seguintes.

---

## 5. MEMBROS

| Nome      | Função                                                                           |
| --------- | -------------------------------------------------------------------------------- |
| Marshadow | Desenvolvedor full-stack, arquitetura do sistema, implementação do motor do jogo |
| —         | Em busca de novos contribuidores                                                 |

---

_Documento gerado em Junho de 2026. O projeto está em desenvolvimento ativo e este documento reflete o estado atual do sistema._
