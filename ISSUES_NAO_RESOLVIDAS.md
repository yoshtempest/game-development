# Issues não resolvidas

Issues sem solução completa. Situação em 2026-12-22.
As resolvidas estão em [ISSUES_RESOLVIDAS.md](ISSUES_RESOLVIDAS.md).

## Resolvidas em parte

| Issue | Título | O que falta | Pull Request |
|---|---|---|---|
| [#739](https://github.com/yoshtempest/game-development/issues/739) | O carregamento de energia para cada personagem irá consistir em | Animação pronta para a Yra. Falta a pasta `inFight/energy/` dos outros personagens. | [#847](https://github.com/yoshtempest/game-development/pull/847) (aberto) |
| [#718](https://github.com/yoshtempest/game-development/issues/718) | Para Samurion, sempre que ele entrar em uma forma diferente, o personagem fica idle e recebe um flash deixando o personagem todo branco | Clarão e pose parada prontos. Faltam as imagens de rosto do Escanor e da Diane. | [#845](https://github.com/yoshtempest/game-development/pull/845) (aberto) |
| [#700](https://github.com/yoshtempest/game-development/issues/700) | Tenta jogar com o personagem Babidi pra tu ver o tanto de erro que tem | Corrigido o jogador desenhado em dobro, que cobria o Modo Tóxico do Babidi. A issue não lista os outros erros. | [#846](https://github.com/yoshtempest/game-development/pull/846) (aberto) |
| [#664](https://github.com/yoshtempest/game-development/issues/664) | Melhorar desempenho do jogo pois está muito pesado em celulares, estudar abordagens para resolver isso | Logs de depuração removidos. Rollback, previsão no cliente e mensagens menores são mudanças de arquitetura. | [#849](https://github.com/yoshtempest/game-development/pull/849) (aberto) |
| [#329](https://github.com/yoshtempest/game-development/issues/329) | Para trocar de arma, Samuel utiliza o grimório de 5 folhas do Asta | Sprites, invocação do grimório e Fúria prontos. Faltam o domínio de jackpot e as habilidades de cada arma. | [#818](https://github.com/yoshtempest/game-development/pull/818) (mesclado) |

## Bloqueadas: falta imagem ou áudio

Só avançam com arte ou som novos.

| Issue | Título | Observação |
|---|---|---|
| [#675](https://github.com/yoshtempest/game-development/issues/675) | O npc Alfa, Edson possui a habilidade "smell" em que ele troca para o sprite smell e depois disso troca para o sprite yelling.svg | Sprites `smell` e `yelling` do Edson. |
| [#657](https://github.com/yoshtempest/game-development/issues/657) | Adicionar voz da Belatrix para a personagem Kamy Kaze | Voz de vitória da Camy Kaze. |
| [#637](https://github.com/yoshtempest/game-development/issues/637) | Criar icones para as classes de npcs | Ícones das classes de NPC. |
| [#602](https://github.com/yoshtempest/game-development/issues/602) | Adicionar select.mp3 para cada personagem | `select.mp3` de cada personagem. |
| [#524](https://github.com/yoshtempest/game-development/issues/524) | Criar sprites para MachineGama bloqueando, atacando após bloqueio, pulando, agachando, andando agachado, preAttack e habilidades |  |
| [#488](https://github.com/yoshtempest/game-development/issues/488) | Rei Piu vai possuir um visual humano, ler descrições que eu fiz para fazer os visuais dos alfas. |  |
| [#481](https://github.com/yoshtempest/game-development/issues/481) | Melhorar animação de Rapariga andando |  |
| [#464](https://github.com/yoshtempest/game-development/issues/464) | + imagens |  |
| [#454](https://github.com/yoshtempest/game-development/issues/454) | Caso o jogador esteja com o pet "rapariga" equipado, o npc gato falante possui uma interação especial. | Diálogos prontos em `data/dialogues/talkingCat`, mas o Gato Falante não tem sprite nem cena. |
| [#425](https://github.com/yoshtempest/game-development/issues/425) | Adicionar efeitos sonoros para os ataques padrões de todo personagem |  |
| [#380](https://github.com/yoshtempest/game-development/issues/380) | Criar imagens para as 3 formas diferentes de ataque básico para cada personagem |  |
| [#367](https://github.com/yoshtempest/game-development/issues/367) | Ajustar visual de Larissa para que ela pareça o Vladimir, com uma roupa vermelha e um manto de vampiro |  |
| [#365](https://github.com/yoshtempest/game-development/issues/365) | Fazer imagens para Spirit, Technique e Energy.svg no menu de status |  |
| [#291](https://github.com/yoshtempest/game-development/issues/291) | Criar imagem para as habilidades dos bosses |  |
| [#287](https://github.com/yoshtempest/game-development/issues/287) | Criar imagens para as habilidades dos personagens |  |
| [#280](https://github.com/yoshtempest/game-development/issues/280) | Criar image FaceFront para os personagens |  |
| [#230](https://github.com/yoshtempest/game-development/issues/230) | Imagens faltando |  |
| [#223](https://github.com/yoshtempest/game-development/issues/223) | Adicionar imagem dos portais dimensionais | Imagens dos portais. |
| [#125](https://github.com/yoshtempest/game-development/issues/125) | Usar o ElevenLabs para criar aúdio com IA | Depende da ElevenLabs. |
| [#101](https://github.com/yoshtempest/game-development/issues/101) | Criar imageFace dos personagens e imagens de movimento |  |
| [#72](https://github.com/yoshtempest/game-development/issues/72) | adicionar sprite de ataque do personagem do jogador enquanto está agachado | Sprite de ataque agachado. |
| [#25](https://github.com/yoshtempest/game-development/issues/25) | adicionar efeitos sonoros para todos os tipos de trabalhos | Sons de cada trabalho. |

## Bloqueadas: dependem de outra parte do jogo ou serviço

| Issue | Título | Observação |
|---|---|---|
| [#698](https://github.com/yoshtempest/game-development/issues/698) | No modo multiplayer, além do jogador poder entrar na sala usando o código, adicionar todas as salas criadas abaixo | O serviço de salas não oferece lista pública. |
| [#620](https://github.com/yoshtempest/game-development/issues/620) | Multiplayer - Raids | Raids precisam de servidor e de rotação semanal. |
| [#619](https://github.com/yoshtempest/game-development/issues/619) | Adicionar sistema de troca de itens entre jogadores | Troca de itens precisa de validação no servidor. |
| [#300](https://github.com/yoshtempest/game-development/issues/300) | Y.R.A deve ter uma interação especial ao passar na frente da casa de Denis em Bocaina Saga | Não existem cenas da Bocaina. |
| [#144](https://github.com/yoshtempest/game-development/issues/144) | Adicionar venda de itens | A loja da Bocaina não existe. O menu Mercantil já faz ofertas de compra e venda. |

## Precisam de esclarecimento

Falta uma decisão sua ou mais informação.

| Issue | Título | Observação |
|---|---|---|
| [#760](https://github.com/yoshtempest/game-development/issues/760) | o jogador poderá voar no zecaUrubu sobrevoando a cidade após fazer alguma missão relacionada ao ato de voar. | Falta definir a missão e o sobrevoo da cidade. |
| [#758](https://github.com/yoshtempest/game-development/issues/758) | Ideias de batalhas |  |
| [#751](https://github.com/yoshtempest/game-development/issues/751) | Sempre que YRA procede no combo de selos, o efeito sonoro de assistência do LOL é disparado | O som pode ser intencional: remover, trocar ou manter? |
| [#729](https://github.com/yoshtempest/game-development/issues/729) | Yvel, pensar nas habilidades do personagem com cada arma | São ideias por arma; falta escolher quais entram e os números. |
| [#721](https://github.com/yoshtempest/game-development/issues/721) | E a personagem Drika? Ela tem as sprites então cadê as Issues das habilidades e tudo mais? | Issue sem descrição. |
| [#715](https://github.com/yoshtempest/game-development/issues/715) | Cadê as magias da personagem Camy Kaze e do personagem Levy? Crie as issues, planeje e faça, vamos |  |
| [#714](https://github.com/yoshtempest/game-development/issues/714) | Olha um pouco a personagem de Larissa pra tu ver se não acha mt problema |  |
| [#649](https://github.com/yoshtempest/game-development/issues/649) | Possíveis poderes/habilidades para YRA | Lista de ideias para a Yra; falta escolher o kit. |
| [#381](https://github.com/yoshtempest/game-development/issues/381) | Adicionar habilidades de Eduarda, Samuel e Babidi | Issue sem descrição. |
| [#75](https://github.com/yoshtempest/game-development/issues/75) | Player Fly | Mesmo pedido da #760. |

## Talvez já prontas

Encontrei código relacionado, mas não comparei item por item. Confira antes de fechar.

| Issue | Título | Observação |
|---|---|---|
| [#656](https://github.com/yoshtempest/game-development/issues/656) | Adicionar animação para Laricell arremessando a bomba | Poses `preThrow` e `throw` da Laricell já existem. |
| [#521](https://github.com/yoshtempest/game-development/issues/521) | SrGuaxinim, habilidades |  |
| [#477](https://github.com/yoshtempest/game-development/issues/477) | A habilidade de Rapariga vai ser invocar um gato para batalha, esse gato pode ser | Gatos em `petSkills/raparigaCats.ts`. |
| [#458](https://github.com/yoshtempest/game-development/issues/458) | Batalha com Rick tóxico |  |
| [#457](https://github.com/yoshtempest/game-development/issues/457) | Rick tóxico npc lendário |  |
| [#444](https://github.com/yoshtempest/game-development/issues/444) | Mahoraga, boss super tank em shibuya, boss de evento, 1 vez por dai, o mahoraga aparece (de 2 da tarde até 7 da noite ele pode aparecer) | Evento do Mahoraga com notificação. |
| [#418](https://github.com/yoshtempest/game-development/issues/418) | Sistema de afinidade | Afinidade no menu de Pets. |
| [#301](https://github.com/yoshtempest/game-development/issues/301) | Denis Battle | Ataque próprio do Denis. |
| [#298](https://github.com/yoshtempest/game-development/issues/298) | As irmãs planetárias seram duas npcs juntas na mesma batalha, Netali e Marquesa | Netali, Marquesa e fusão registradas. |
| [#292](https://github.com/yoshtempest/game-development/issues/292) | Manim battle | Ataque próprio do Manim, com fases. |
| [#289](https://github.com/yoshtempest/game-development/issues/289) | Neimito battle | Ataque próprio do Neimito. |
| [#247](https://github.com/yoshtempest/game-development/issues/247) | Ematron habilities |  |
| [#217](https://github.com/yoshtempest/game-development/issues/217) | Yvel | A carga do Yvel congela o mundo e troca a arma. |
| [#183](https://github.com/yoshtempest/game-development/issues/183) | Yvel |  |
| [#182](https://github.com/yoshtempest/game-development/issues/182) | Character passive habilities | Passivas em `data/characters/passives`. |
| [#146](https://github.com/yoshtempest/game-development/issues/146) | Iscas | Iscas de batalha e de recurso implementadas. |
| [#138](https://github.com/yoshtempest/game-development/issues/138) | Criar mecânicas de iscas para a pesca | Iscas implementadas; falta o NPC Jax na Bocaina. |
| [#108](https://github.com/yoshtempest/game-development/issues/108) | Yvel será inspirado no Archer |  |
| [#53](https://github.com/yoshtempest/game-development/issues/53) | Criar expansões de domínio | Domínios implementados para parte dos personagens. |

## Conteúdo novo de grande porte

Mundos, chefes, NPCs, personagens e sistemas. Precisam de arte e de um plano próprio antes de virar PR.

| Issue | Título | Observação |
|---|---|---|
| [#693](https://github.com/yoshtempest/game-development/issues/693) | O Rei piu deve ficar sentado em um trono emcima de um palanque assistindo os pius imperiais lutarem por ele |  |
| [#676](https://github.com/yoshtempest/game-development/issues/676) | Colocar o pedro magias no jogo como um npc da escola que ajuda o jogador por meio de magias |  |
| [#674](https://github.com/yoshtempest/game-development/issues/674) | Percebi que no Otpokemon, tudo tem uma animação para parecer que o mundo está vivo, apesar de estar parado |  |
| [#669](https://github.com/yoshtempest/game-development/issues/669) | Adicionar evento aleatório de interferência nos portais do Doofus Rick |  |
| [#663](https://github.com/yoshtempest/game-development/issues/663) | Animações para personagens no modo explore |  |
| [#502](https://github.com/yoshtempest/game-development/issues/502) | A lagoa do Canto vai estar tomada por indigenas e dinossauros, será lá que o jogador irá encontrar o pet scaryMonters |  |
| [#470](https://github.com/yoshtempest/game-development/issues/470) | A fome estará atacando a grovila e Kim-Jon-Panda é um dos sobreviventes que está em seu Bunker |  |
| [#452](https://github.com/yoshtempest/game-development/issues/452) | Jogador poderá ter uma casa acima da mãe do hawk |  |
| [#445](https://github.com/yoshtempest/game-development/issues/445) | Doofus Rick anda pela bocaina e pode ser encontrado em qualquer lugar |  |
| [#443](https://github.com/yoshtempest/game-development/issues/443) | Sukuna faz a limpa em Shybuya para conseguir as cargas da joia totalizadora e juntar seus dedos, dai independente do resultado da batalha, ele foge |  |
| [#417](https://github.com/yoshtempest/game-development/issues/417) | Sala dos prof |  |
| [#377](https://github.com/yoshtempest/game-development/issues/377) | Criar um personagem jogável, só é possível ver a silhueta do personagem, ele veste um terno de empresário e utiliza somente os punhos na batalha |  |
| [#327](https://github.com/yoshtempest/game-development/issues/327) | Mesclar Jibaro com mundo de OnePiece |  |
| [#322](https://github.com/yoshtempest/game-development/issues/322) | Em prol de reaproveitar as imagens, irei criar os npcs que serão usados tanto na Bocaina quanto no Jomasio serão a V1 ou V2 do mesmo personagem |  |
| [#309](https://github.com/yoshtempest/game-development/issues/309) | Bosses do PT (Partindo os Trabalhadores) |  |
| [#307](https://github.com/yoshtempest/game-development/issues/307) | TrueVandinha battle |  |
| [#299](https://github.com/yoshtempest/game-development/issues/299) | O conselho dos manos passa a missão... |  |
| [#297](https://github.com/yoshtempest/game-development/issues/297) | Criar puzzles com easterEggs que apenas um personagem do jogo consiga solucionar (mesma mecânica de Guenshin Impact) |  |
| [#290](https://github.com/yoshtempest/game-development/issues/290) | Na batalha contra o Fragmento de Vandinha alfa |  |
| [#260](https://github.com/yoshtempest/game-development/issues/260) | Dragon world |  |
| [#227](https://github.com/yoshtempest/game-development/issues/227) | Drika idea |  |
| [#226](https://github.com/yoshtempest/game-development/issues/226) | Fate world |  |
| [#224](https://github.com/yoshtempest/game-development/issues/224) | Bleach World |  |
| [#222](https://github.com/yoshtempest/game-development/issues/222) | Rick and Morty World |  |
| [#221](https://github.com/yoshtempest/game-development/issues/221) | Adicionar mundos com missões |  |
| [#193](https://github.com/yoshtempest/game-development/issues/193) | O jogador poderá coletar as cartas de reincardion com os capítulos, pelo mapa do jomásio |  |
| [#188](https://github.com/yoshtempest/game-development/issues/188) | Levi |  |
| [#168](https://github.com/yoshtempest/game-development/issues/168) | Criar puzzles de tipagem para missões secundárias |  |
| [#136](https://github.com/yoshtempest/game-development/issues/136) | Agricultor |  |
| [#90](https://github.com/yoshtempest/game-development/issues/90) | O jogador poderá comprar casas na bocaina e fazer várias coisas: |  |
| [#84](https://github.com/yoshtempest/game-development/issues/84) | New divines in game |  |
| [#83](https://github.com/yoshtempest/game-development/issues/83) | Dôjo in Bocaina |  |
| [#82](https://github.com/yoshtempest/game-development/issues/82) | New skins |  |
| [#81](https://github.com/yoshtempest/game-development/issues/81) | New pet kraken |  |
| [#79](https://github.com/yoshtempest/game-development/issues/79) | Bocaina Almanax map idea |  |
| [#77](https://github.com/yoshtempest/game-development/issues/77) | Levi character idea |  |
| [#76](https://github.com/yoshtempest/game-development/issues/76) | Bet minigame |  |
| [#74](https://github.com/yoshtempest/game-development/issues/74) | New pet interaction |  |
| [#73](https://github.com/yoshtempest/game-development/issues/73) | Baal npc ideia |  |
| [#71](https://github.com/yoshtempest/game-development/issues/71) | the world devourer npc |  |
| [#70](https://github.com/yoshtempest/game-development/issues/70) | the strongest man under the heavens |  |
| [#69](https://github.com/yoshtempest/game-development/issues/69) | the dark knight npc |  |
| [#68](https://github.com/yoshtempest/game-development/issues/68) | untracked monster npc |  |
| [#67](https://github.com/yoshtempest/game-development/issues/67) | the masterpiece npc |  |
| [#66](https://github.com/yoshtempest/game-development/issues/66) | the chaos creator npc |  |
| [#65](https://github.com/yoshtempest/game-development/issues/65) | The first nightmare npc |  |
| [#62](https://github.com/yoshtempest/game-development/issues/62) | Criar plausabilidade ao jogo no capítulo 3 |  |
| [#61](https://github.com/yoshtempest/game-development/issues/61) | Adicionar profundidade ao jogo |  |
| [#60](https://github.com/yoshtempest/game-development/issues/60) | No segundo capítulo do jogo |  |
| [#59](https://github.com/yoshtempest/game-development/issues/59) | Adicionar o npc inimigo e também pet Zeca urubu |  |
| [#56](https://github.com/yoshtempest/game-development/issues/56) | As cartas dropadas por npcs devem ter |  |
| [#55](https://github.com/yoshtempest/game-development/issues/55) | adicionar eventos mensais que acontecem em cidades diferentes do mapa, por exemplo festa junina e essas coisas |  |
| [#41](https://github.com/yoshtempest/game-development/issues/41) | Alfas |  |

## Ideias, planos e notas

Não descrevem uma mudança fechada no código.

| Issue | Título | Observação |
|---|---|---|
| [#736](https://github.com/yoshtempest/game-development/issues/736) | O  DeepSeek V4.1 Flash (Free) é o melhor modelo para refatoração |  |
| [#677](https://github.com/yoshtempest/game-development/issues/677) | Criar bot em python para gerar as imagens de movement para todos os personagens e npcs |  |
| [#668](https://github.com/yoshtempest/game-development/issues/668) | Plano de otimização para o modo online |  |
| [#633](https://github.com/yoshtempest/game-development/issues/633) | Como ganhar dinheiro com o jogo |  |
| [#547](https://github.com/yoshtempest/game-development/issues/547) | Melhorias de aúdio |  |
| [#546](https://github.com/yoshtempest/game-development/issues/546) | Melhorias na interface |  |
| [#545](https://github.com/yoshtempest/game-development/issues/545) | Melhorias nas quests |  |
| [#544](https://github.com/yoshtempest/game-development/issues/544) | Melhorias para o combate |  |
| [#543](https://github.com/yoshtempest/game-development/issues/543) | Melhoria na exploração |  |
| [#542](https://github.com/yoshtempest/game-development/issues/542) | Melhorias para o OnBoarding |  |
| [#541](https://github.com/yoshtempest/game-development/issues/541) | Melhorias "Social" |  |
| [#536](https://github.com/yoshtempest/game-development/issues/536) | Plano de refatoração para o useBattleCombat |  |
| [#446](https://github.com/yoshtempest/game-development/issues/446) | Quando ocorrer o RateLimit exceed, basta usar /models e trocar o modelo para outro que tenha créditos |  |
| [#310](https://github.com/yoshtempest/game-development/issues/310) | "Isso é Jomásio Adventures" |  |
| [#228](https://github.com/yoshtempest/game-development/issues/228) | Como derrotar cada boss de Sobrenatural |  |
| [#110](https://github.com/yoshtempest/game-development/issues/110) | Expansão de domínio |  |
| [#109](https://github.com/yoshtempest/game-development/issues/109) | Ideas of each character |  |
| [#78](https://github.com/yoshtempest/game-development/issues/78) | Multiplayer idea |  |
| [#57](https://github.com/yoshtempest/game-development/issues/57) | Ajustar isso para melhorar a retenção inicial do jogo |  |
| [#40](https://github.com/yoshtempest/game-development/issues/40) | Pesca |  |

## Analisadas no primeiro lote, sem PR

### #756 — A pcsRoomSixDialogue deve possuir um AutoStartDialogue

- **Classificação:** Não aplicável
- **Motivo da não resolução:** Fechada como concluída no GitHub.

### #755 — A pcsRoomFiveDialogue deve possuir um AutoStartDialogue

- **Classificação:** Não aplicável
- **Motivo da não resolução:** Fechada como concluída no GitHub.

### #754 — A pcsRoomFourDialogue deve possuir um AutoStartDialogue

- **Classificação:** Não aplicável
- **Motivo da não resolução:** Fechada como concluída no GitHub.

### #752 — Em BrodiClassDialogue, todos os diálogos de Marshadow estão retornando a imagem defeat.webp

- **Classificação:** Não aplicável
- **Motivo da não resolução:** Fechada como concluída no GitHub.

### #748 — Ajustar para que os ataques de Natsuki e Ematron também possuam som

- **Classificação:** Não aplicável
- **Motivo da não resolução:** Fechada como concluída no GitHub.

### #743 — Quando a personagem Laricell utiliza a habilidade e invoca a parede que bloqueia alguns ataques

- **Classificação:** Não aplicável
- **Motivo da não resolução:** Fechada como concluída no GitHub.

### #742 — A sombra na batalha tá expandida, ela deve se adaptar a silhueta da imagem do personagem, então ela não possui um formato quadrado

- **Classificação:** Não aplicável
- **Motivo da não resolução:** Fechada como concluída no GitHub.

### #720 — Tá sem nada para fazer? E o personagem Sr Guaxinim, ele tem sprites mas tá sem as habilidades em, escreve as Issues ai pô

- **Classificação:** Não aplicável
- **Motivo da não resolução:** Fechada como concluída no GitHub.

### #719 — Adicionar animação para as esferas de Natsuki possuirem alguns feixes brancos que ficam girando ao redor delas, elas ficarão girando também

- **Classificação:** Não aplicável
- **Motivo da não resolução:** Fechada como concluída no GitHub.
