# Relatório de resolução das issues

Análise das 50 issues mais recentes (#712 a #762; a #721 não aparece na lista). Base: `main` em `15f282ee`.

## Resumo geral

| Resultado | Quantidade |
|---|---|
| Analisadas | 50 |
| Resolvidas em branch própria | 22 |
| Pull requests abertos | 22 |
| Precisam de esclarecimento | 14 |
| Não aplicáveis | 10 |
| Bloqueadas | 4 |

Há um PR aberto para cada issue resolvida (#763 a #784). Nenhum foi mesclado.

### Como mesclar

- **#737 antes de #738 e #740**, que foram feitas em cima dela. Os PRs das duas apontam para a branch da #737: depois de mesclá-la, troque a base deles para `main`.
- Três pares mexem nos mesmos arquivos e vão gerar conflito no segundo merge: **#712 e #713**, **#716 e #744**, **#731 e #732**.
- As demais se combinam sem conflito de texto.

### O que foi verificado

- **Cada branch:** TypeScript do app sem erros e ESLint sem erros nos arquivos alterados (a #762 só altera o manifest).
- **Conjunto:** 19 branches juntas (sem #713, #732 e #744, por causa dos conflitos) passaram no TypeScript e no build do app. O build do service worker não foi rodado.
- **No jogo:** #716, #722, #737, #740, #753, #757 e #759 foram testadas num navegador automatizado, nesse conjunto. **As outras 15 não foram testadas no jogo.**
- O projeto não tem suíte de testes.

## Detalhamento individual

### #762 — Por algum motivo não dá para o jogador usar o PWA pelo celular, analisar a causa

- **Classificação:** Resolúvel (resolvida)
- **Problema:** O PWA não abria no celular.
- **Solução:** O manifest apontava para o caminho antigo; agora usa `/game-development/`.
- **Testes:** TypeScript sem erros. Não testada no jogo.
- **Observações:** Só dá para confirmar no celular depois do deploy. Quem já instalou pode precisar reinstalar.
- **Pull Request:** [#784](https://github.com/yoshtempest/game-development/pull/784) · branch `fix/issue-762-pwa-manifest-path`
- **Arquivos modificados (1):**
  - `public/manifest.webmanifest`

### #761 — Em habilidades que o jogador precisa manter pressionada para utilizar, o TOAST está sendo exibido informando que não pode utilizar a habilidade

- **Classificação:** Resolúvel (resolvida)
- **Problema:** O toast de "não pode usar" aparecia ao segurar uma habilidade.
- **Solução:** A repetição da tecla é ignorada antes de checar o bloqueio.
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Pull Request:** [#783](https://github.com/yoshtempest/game-development/pull/783) · branch `fix/issue-761-hold-ability-toast`
- **Arquivos modificados (1):**
  - `src/hooks/battle/useAbilityShortcuts.ts`

### #760 — o jogador poderá voar no zecaUrubu sobrevoando a cidade após fazer alguma missão relacionada ao ato de voar.

- **Classificação:** Necessita de esclarecimentos
- **Motivo da não resolução:** A missão de voo e o sobrevoo da cidade não estão definidos.
- **O que seria necessário:** Descrever a missão, a tela de voo e o que o jogador pode fazer.

### #759 — Montarias de terreno

- **Classificação:** Resolúvel (resolvida)
- **Problema:** Lupita e Duque também devem ser montarias.
- **Solução:** As duas viraram montarias de terreno. O Duque foi espelhado, porque a arte dele olha para a esquerda.
- **Testes:** TypeScript e ESLint sem erros. Testado no navegador: montado no Duque com Marshadow e na Lupita com Natsuki.
- **Observações:** Só o Marshadow tem sprites `withMount`; os outros montam com o sprite a pé (antes apontava para uma imagem inexistente).
- **Pull Request:** [#782](https://github.com/yoshtempest/game-development/pull/782) · branch `feat/issue-759-land-mounts`
- **Arquivos modificados (6):**
  - `src/components/Game/Entities/PetFollower/index.tsx`
  - `src/components/Game/Entities/Player/index.tsx`
  - `src/data/characters/pets/mountLayers.ts`
  - `src/data/characters/pets/petSkills/pets/duque.ts`
  - `src/data/characters/pets/petSkills/pets/lupita.ts`
  - `src/utils/character/petVisuals.ts`

### #758 — Ideias de batalhas

- **Classificação:** Necessita de esclarecimentos
- **Motivo da não resolução:** São ideias de batalhas aquáticas, de fogo e aéreas.
- **O que seria necessário:** Definir batalhas, regras e pets de cada uma.

### #757 — Criar animação de craft de ferramentas

- **Classificação:** Resolúvel (resolvida)
- **Problema:** Faltava animação ao craftar ferramentas.
- **Solução:** Martelo com faíscas e brilho na cor do ranque; o item é entregue no fim (1,5 s). Sair da tela cancela sem gastar material.
- **Testes:** TypeScript e ESLint sem erros. Testado no navegador: animação tocou e a ferramenta foi entregue.
- **Observações:** A issue não descreve a animação: o visual é proposta minha, sem imagem nova.
- **Pull Request:** [#781](https://github.com/yoshtempest/game-development/pull/781) · branch `feat/issue-757-craft-animation`
- **Arquivos modificados (6):**
  - `src/components/Game/Navbar/ExploreNavbar/Professions/ProfessionDetail/CraftAnimation/index.tsx`
  - `src/components/Game/Navbar/ExploreNavbar/Professions/ProfessionDetail/CraftAnimation/styles.module.css`
  - `src/components/Game/Navbar/ExploreNavbar/Professions/ProfessionDetail/index.tsx`
  - `src/components/Game/Navbar/ExploreNavbar/Professions/ProfessionDetail/styles.module.css`
  - `src/data/professions/craftAnimation.ts`
  - `src/hooks/menu/professions/useProfessionDetail.ts`

### #756 — A pcsRoomSixDialogue deve possuir um AutoStartDialogue

- **Classificação:** Não aplicável
- **Motivo da não resolução:** Fechada como concluída no GitHub.

### #755 — A pcsRoomFiveDialogue deve possuir um AutoStartDialogue

- **Classificação:** Não aplicável
- **Motivo da não resolução:** Fechada como concluída no GitHub.

### #754 — A pcsRoomFourDialogue deve possuir um AutoStartDialogue

- **Classificação:** Não aplicável
- **Motivo da não resolução:** Fechada como concluída no GitHub.

### #753 — Após o jogador receber a missão "save_ematron"

- **Classificação:** Resolúvel (resolvida)
- **Problema:** Faltava a cutscene da livraria após receber "save_ematron".
- **Solução:** Neimito diz "Abra kadabra!", as estantes abrem e os dois entram na passagem. Roda uma vez por save.
- **Testes:** TypeScript e ESLint sem erros. Testado no navegador: cutscene do início ao fim, e não repete após recarregar. O teste pegou um travamento na primeira versão, já corrigido.
- **Observações:** Na primeira visita à livraria, a fala de memória da cena aparece junto com a cutscene.
- **Pull Request:** [#780](https://github.com/yoshtempest/game-development/pull/780) · branch `feat/issue-753-library-cutscene`
- **Arquivos modificados (6):**
  - `src/data/dialogues/library/passageCutscene.ts`
  - `src/data/flags/index.ts`
  - `src/data/scene/libraryPassage.ts`
  - `src/features/library/index.tsx`
  - `src/hooks/scene/libraryPassage/types.ts`
  - `src/hooks/scene/libraryPassage/useLibraryPassageCutscene.ts`

### #752 — Em BrodiClassDialogue, todos os diálogos de Marshadow estão retornando a imagem defeat.webp

- **Classificação:** Não aplicável
- **Motivo da não resolução:** Fechada como concluída no GitHub.

### #751 — Sempre que YRA procede no combo de selos, o efeito sonoro de assistência do LOL é disparado

- **Classificação:** Necessita de esclarecimentos
- **Motivo da não resolução:** Não encontrei no código um combo de selos da Yra nem um som identificável como o do LOL. Também pode ser um pedido para adicionar o som.
- **O que seria necessário:** Dizer se é bug ou pedido, e qual arquivo de som.

### #750 — Yvel segurar armas plano

- **Classificação:** Necessita de esclarecimentos
- **Motivo da não resolução:** É um plano grande: posturas, encaixes, editor no Admin.
- **O que seria necessário:** Dividir em etapas e definir as coordenadas de encaixe.

### #749 — Observar se o efeito sonoro critical está funcionando para Ematron

- **Classificação:** Resolúvel (resolvida)
- **Problema:** O som de crítico não tocava para o Ematron.
- **Solução:** O som de crítico passa a ser escolhido quando o golpe é crítico.
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Pull Request:** [#779](https://github.com/yoshtempest/game-development/pull/779) · branch `fix/issue-749-ematron-critical-sound`
- **Arquivos modificados (3):**
  - `src/data/player/attackSounds.ts`
  - `src/gameRules/battle/applyHit/applyBasicHit.ts`
  - `src/utils/audio/playAttackSound.ts`

### #748 — Ajustar para que os ataques de Natsuki e Ematron também possuam som

- **Classificação:** Não aplicável
- **Motivo da não resolução:** Fechada como concluída no GitHub.

### #747 — Utilizar o efeito sonoro "fatality.mp3" quando o jogador ou o inimigo principal morre

- **Classificação:** Resolúvel (resolvida)
- **Problema:** Usar `fatality.mp3` na morte do jogador ou do inimigo principal.
- **Solução:** Som tocado só na morte definitiva (ressurreição não dispara).
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Pull Request:** [#778](https://github.com/yoshtempest/game-development/pull/778) · branch `feat/issue-747-fatality-sound`
- **Arquivos modificados (1):**
  - `src/hooks/battle/main/battleScene/useScene.ts`

### #746 — Utilizar efeito sonoro "readyFight.mp3" no começo da luta

- **Classificação:** Resolúvel (resolvida)
- **Problema:** Usar `readyFight.mp3` no começo da luta.
- **Solução:** Som tocado na introdução da batalha.
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Pull Request:** [#777](https://github.com/yoshtempest/game-development/pull/777) · branch `feat/issue-746-ready-fight-sound`
- **Arquivos modificados (1):**
  - `src/components/Game/Battle/Modal/Intro/index.tsx`

### #745 — Quando Laricell pula, a parede está subindo em Y junto a personagem, ajustar para que a wall fique Fixa na mesma posição em Y

- **Classificação:** Resolúvel (resolvida)
- **Problema:** A parede de gelo subia junto com o pulo da Laricell.
- **Solução:** A parede guarda a altura do chão em que foi criada.
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Pull Request:** [#776](https://github.com/yoshtempest/game-development/pull/776) · branch `fix/issue-745-ice-wall-fixed-y`
- **Arquivos modificados (3):**
  - `src/components/Game/Battle/Entities/Laricell/index.tsx`
  - `src/hooks/battle/player/characters/laricell/useIceWall.ts`
  - `src/utils/types/battle/npcControl.ts`

### #744 — A habilidade "Brincos" e a "Explosion", são a mesma coisa, remover a habilidade Brincos de Laricell

- **Classificação:** Resolúvel (resolvida)
- **Problema:** "Brincos" e "Explosion" eram a mesma coisa.
- **Solução:** Habilidade Brincos removida; a Explosão de Stacks ficou.
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Observações:** As habilidades seguintes sobem um slot e podem liberar em nível menor. Conflita com a #716.
- **Pull Request:** [#775](https://github.com/yoshtempest/game-development/pull/775) · branch `fix/issue-744-remove-laricell-earrings`
- **Arquivos modificados (18):**
  - `IMAGENS_FALTANDO.md`
  - `src/components/Game/Battle/Buttons/Laricell/ExplodingEarrings/index.tsx`
  - `src/components/Game/Battle/Buttons/Laricell/styles.module.css`
  - `src/components/Game/Battle/Entities/Laricell/index.tsx`
  - `src/components/Game/Battle/Entities/Laricell/styles.module.css`
  - `src/components/Game/Battle/Entities/types.ts`
  - `src/components/Game/Scenes/Battle/components/Abilities/groups/laricell.tsx`
  - `src/data/characters/abilityFactories/groups/abilities1.ts`
  - `src/data/characters/abilityFactories/index.ts`
  - `src/data/characters/laricell/abilities.ts`
  - `src/data/characters/laricell/laricell.ts`
  - `src/hooks/battle/player/characters/laricell/types.ts`
  - `src/hooks/battle/player/characters/laricell/useExplodingEarrings.ts`
  - `src/hooks/battle/player/characters/laricell/useLaricellAbilities.ts`
  - `src/hooks/battle/player/characters/laricell/useLaricellCooldown.ts`
  - `src/hooks/battle/player/characters/laricell/useVampireForm.ts`
  - `src/scenes/shared/types/battleScene.ts`
  - `src/utils/paths/player/playerAbilityBackgroundPath.ts`

### #743 — Quando a personagem Laricell utiliza a habilidade e invoca a parede que bloqueia alguns ataques

- **Classificação:** Não aplicável
- **Motivo da não resolução:** Fechada como concluída no GitHub.

### #742 — A sombra na batalha tá expandida, ela deve se adaptar a silhueta da imagem do personagem, então ela não possui um formato quadrado

- **Classificação:** Não aplicável
- **Motivo da não resolução:** Fechada como concluída no GitHub.

### #741 — Quando a batalha é pausada, os projéteis devem parar de se mover, eles param até que a batalha seja despausada

- **Classificação:** Resolúvel (resolvida)
- **Problema:** Projéteis continuavam andando com a batalha pausada.
- **Solução:** Projéteis do NPC e do jogador congelam com o menu aberto e retomam de onde pararam.
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Pull Request:** [#774](https://github.com/yoshtempest/game-development/pull/774) · branch `fix/issue-741-pause-projectiles`
- **Arquivos modificados (7):**
  - `src/gameRules/npc/projectile/shiftProjectileClock.ts`
  - `src/hooks/battle/npc/useProjectile.ts`
  - `src/hooks/battle/player/characters/babidi/energyAttack/useEnergyAttack.ts`
  - `src/hooks/battle/player/characters/babidi/missile/useMissile.ts`
  - `src/hooks/battle/player/characters/ematron/genkiDama/useGenkiDama.ts`
  - `src/hooks/battle/player/characters/srGuaxinim/oraPunch/useOraPunch.ts`
  - `src/hooks/battle/player/playerSpecialProjectile/usePlayerSpecialProjectile.ts`

### #740 — Sprites dos personagens durante o carregamento de energia

- **Classificação:** Resolúvel (resolvida)
- **Problema:** Cada personagem precisa de um sprite ao carregar energia.
- **Solução:** Marshadow usa `idle3`, SrGuaxinim `idle2` e Ematron `chargingKi` com o efeito. O botão próprio de carga do Ematron saiu, já que segurar o ataque faz o mesmo.
- **Testes:** TypeScript e ESLint sem erros. Testado no navegador: sprites do Marshadow e do Ematron corretos ao segurar e ao soltar.
- **Observações:** Depende da #737: mesclar a #737 antes. O sprite do SrGuaxinim ainda não aparece, porque ele não carrega energia (ver #737). Sem o botão antigo, Genki Dama e Kamehameha sobem um slot e podem liberar em nível menor.
- **Pull Request:** [#773](https://github.com/yoshtempest/game-development/pull/773) · branch `feat/issue-740-charge-energy-sprites`
- **Arquivos modificados (19):**
  - `src/components/Game/Battle/Buttons/Ematron/KiCharge/index.tsx`
  - `src/components/Game/Battle/Buttons/Ematron/KiCharge/styles.module.css`
  - `src/components/Game/Battle/Replay/PlayerSprite/index.tsx`
  - `src/components/Game/Entities/Player/Battle/hooks/useBattleSprite.ts`
  - `src/components/Game/Entities/Player/Battle/index.tsx`
  - `src/components/Game/Entities/Player/Battle/utils/resolvePlayerSprite.ts`
  - `src/components/Game/Scenes/Battle/components/Abilities/groups/ematron.tsx`
  - `src/components/Game/Scenes/Battle/components/Abilities/types.ts`
  - `src/components/Game/Scenes/Battle/index.tsx`
  - `src/data/battle/animationFlow.ts`
  - `src/data/characters/ematron/abilities.ts`
  - `src/data/characters/ematron/index.ts`
  - `src/gameRules/battle/playerStates/resolveSpriteState.ts`
  - `src/hooks/battle/charge/useChargeEnergy.ts`
  - `src/hooks/battle/main/battleCombat/useBattleCombat.ts`
  - `src/hooks/battle/main/battleScene/useScene.ts`
  - `src/hooks/battle/player/characters/ematron/kiCharge/types.ts`
  - `src/hooks/battle/player/characters/ematron/kiCharge/useKiCharge.ts`
  - `src/scenes/shared/types/battleScene.ts`

### #739 — O carregamento de energia para cada personagem irá consistir em

- **Classificação:** Bloqueada
- **Motivo da não resolução:** Só a Yra tem a pasta `energy/`; a issue pede 2 ou 3 sprites por personagem.
- **O que seria necessário:** As pastas `inFight/energy/` dos outros personagens. A base já está na #737.

### #738 — Adicionar ao combatTutorial o ensinamento sobre como carregar energia, como se agachar e como bloquear golpes.

- **Classificação:** Resolúvel (resolvida)
- **Problema:** O tutorial não ensinava a carregar energia.
- **Solução:** Nova etapa "Segure L para carregar sua energia". Agachar e bloquear já eram ensinados.
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Observações:** Depende da #737: mesclar a #737 antes.
- **Pull Request:** [#772](https://github.com/yoshtempest/game-development/pull/772) · branch `feat/issue-738-tutorial-charge-energy`
- **Arquivos modificados (3):**
  - `src/gameRules/tutorial/combatTasks.ts`
  - `src/hooks/tutorial/useCombatTasks.ts`
  - `src/pages/CombatTutorial/index.tsx`

### #737 — Ataques carregados

- **Classificação:** Resolúvel (resolvida)
- **Problema:** O ataque carregado deve virar "Carregar energia".
- **Solução:** Segurar o ataque recupera energia (+1 a cada 100 ms) desde o nível 1, sem dano ao soltar. A investida antiga (`useDash`) foi removida.
- **Testes:** TypeScript e ESLint sem erros. Testado no navegador: segurando 2,2 s, o Ki do Ematron foi de 11 para 33; parado, sobe 1 por segundo.
- **Observações:** O SrGuaxinim fica de fora, porque segurar o ataque dele já é o ORA ORA. A forja de arma do Yvel foi mantida.
- **Pull Request:** [#763](https://github.com/yoshtempest/game-development/pull/763) · branch `feat/issue-737-charge-energy`
- **Arquivos modificados (17):**
  - `AGENTS.md`
  - `src/data/battle/animationFlow.ts`
  - `src/data/battle/charge.ts`
  - `src/data/characters/unlockLevels.ts`
  - `src/data/characters/yvel/yvelWeapons.ts`
  - `src/gameRules/battle/damage/berserk.ts`
  - `src/hooks/battle/charge/attack/types.ts`
  - `src/hooks/battle/charge/attack/useAttack.ts`
  - `src/hooks/battle/charge/dash/types.ts`
  - `src/hooks/battle/charge/dash/useDash.ts`
  - `src/hooks/battle/charge/types.ts`
  - `src/hooks/battle/charge/useChargeEnergy.ts`
  - `src/hooks/battle/defeat/types.ts`
  - `src/hooks/battle/main/battleCombat/useBattleCombat.ts`
  - `src/hooks/battle/main/battleCombatActions/types.ts`
  - `src/hooks/battle/main/battleCombatActions/useBattleCombatActions.ts`
  - `src/scenes/shared/types/battleScene.ts`

### #736 — O  DeepSeek V4.1 Flash (Free) é o melhor modelo para refatoração

- **Classificação:** Não aplicável
- **Motivo da não resolução:** É uma opinião sobre um modelo de IA, não um problema do jogo.

### #735 — Criar animação de cura usando os 2 novos sprites de Heal para a batalha e que também pode servir no modo Explore

- **Classificação:** Necessita de esclarecimentos
- **Motivo da não resolução:** Não dá para saber quais são os "2 novos sprites". `heal.webp` e `heal2.webp` do Natsuki já são usados na batalha.
- **O que seria necessário:** Dizer quais sprites são e quando a cura deve animar na exploração.

### #734 — Criar animação para o LevelUp do personagem durante a batalha, irei usar as 2 novas sprites de levelUp para essa animação

- **Classificação:** Bloqueada
- **Motivo da não resolução:** Os dois sprites de levelUp não estão no repositório.
- **O que seria necessário:** Adicionar as imagens do raio central e do "levelUp" em `public/assets/`.

### #733 — O background da habilidade bitesTheDust de SrGuaxinim não está sendo exibida no <SpecialIntro>, ajustar isso

- **Classificação:** Resolúvel (resolvida)
- **Problema:** O fundo do bitesTheDust não aparecia na introdução da Killer Queen.
- **Solução:** A introdução passa a pedir o fundo correto.
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Pull Request:** [#771](https://github.com/yoshtempest/game-development/pull/771) · branch `fix/issue-733-killer-queen-intro-background`
- **Arquivos modificados (1):**
  - `src/hooks/battle/main/battleCombat/useBattleCombat.ts`

### #732 — As animações que o jogador usa como por exemplo "sitting" não estão sendo exibidas no modo multiplayer, ajustar para que seja visível para todos os jogadores

- **Classificação:** Resolúvel (resolvida)
- **Problema:** Animações como "sitting" não apareciam para os outros jogadores.
- **Solução:** A animação em curso entra no estado enviado à sala e é desenhada no avatar remoto.
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Observações:** Falta testar com dois jogadores reais. Conflita com a #731.
- **Pull Request:** [#770](https://github.com/yoshtempest/game-development/pull/770) · branch `fix/issue-732-remote-player-emotes`
- **Arquivos modificados (4):**
  - `src/components/Game/GameApp/useOnlineGameSync.ts`
  - `src/components/Game/RemotePlayers/index.tsx`
  - `src/contexts/onlineHelpers.ts`
  - `src/contexts/onlineTypes.ts`

### #731 — No modo multiplayer, o pet que o jogador está usando deve ser visível para todos os jogadores, isso se aplica tanto no modo Explore quanto na batalha

- **Classificação:** Resolúvel (resolvida)
- **Problema:** O pet de cada jogador não aparecia para os outros.
- **Solução:** O pet equipado (e a montaria) passa a ser anunciado e desenhado na exploração, um tile atrás do dono.
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Observações:** Na batalha o pet já era transmitido, pela leitura do código. Falta testar com dois jogadores reais. Conflita com a #732.
- **Pull Request:** [#769](https://github.com/yoshtempest/game-development/pull/769) · branch `feat/issue-731-remote-player-pet`
- **Arquivos modificados (8):**
  - `src/components/Game/GameApp.tsx`
  - `src/components/Game/GameApp/useOnlineGameSync.ts`
  - `src/components/Game/RemotePlayers/index.tsx`
  - `src/components/Game/Scenes/Explore/components/PlayerLayer/index.tsx`
  - `src/contexts/onlineHelpers.ts`
  - `src/contexts/onlineTypes.ts`
  - `src/hooks/scene/pet/useExplorePet.ts`
  - `src/utils/character/explorePet.ts`

### #730 — Caso o personagem utilize a habilidade ThrowArm e fique sem nenhuma arma

- **Classificação:** Bloqueada
- **Motivo da não resolução:** Depende da habilidade ThrowArm, que hoje só existe como sprite (`yvel/inFight/habilities/throwArm`).
- **O que seria necessário:** Implementar o arremesso de arma da #729 primeiro.

### #729 — Yvel, pensar nas habilidades do personagem com cada arma

- **Classificação:** Necessita de esclarecimentos
- **Motivo da não resolução:** É um planejamento: lista ideias de habilidades por arma do Yvel.
- **O que seria necessário:** Escolher quais entram primeiro e dividir em issues menores.

### #728 — Kit de magias proporcionado por cada elemento

- **Classificação:** Necessita de esclarecimentos
- **Motivo da não resolução:** Faz parte do sistema de magos, que ainda não existe no código. É o kit de cada elemento.
- **O que seria necessário:** Efeito, dano e sprites de cada kit, depois da #727.

### #727 — Magias dos magos:

- **Classificação:** Necessita de esclarecimentos
- **Motivo da não resolução:** Faz parte do sistema de magos, que ainda não existe no código. É a lista de magias.
- **O que seria necessário:** Efeito, dano e sprites de cada magia.

### #726 — Os magos irão possuir um button de habilidade que irá servir para selecionar o tipo elemental que será usado, visto que elementos diferentes possuem propriedades e habilidades diferentes

- **Classificação:** Necessita de esclarecimentos
- **Motivo da não resolução:** Faz parte do sistema de magos, que ainda não existe no código. Trata do seletor de elemento.
- **O que seria necessário:** Definir quem usa e como a seleção aparece na tela.

### #725 — Ao fundir magias para criar uma magia com ambas as propriedades, a magia custa 1.75x o custo padrão da mana

- **Classificação:** Necessita de esclarecimentos
- **Motivo da não resolução:** Faz parte do sistema de magos, que ainda não existe no código. Trata do custo de fusão.
- **O que seria necessário:** Depende de #724 e #726.

### #724 — Os magos usam magia elemental e combinam elementos entre si, os elementos usados pelos magos são

- **Classificação:** Necessita de esclarecimentos
- **Motivo da não resolução:** Faz parte do sistema de magos, que ainda não existe no código. Trata dos elementos e suas propriedades.
- **O que seria necessário:** Definir os números (duração, chance, dano) de cada elemento.

### #723 — As habilidades dos magos precisam de tempo, conforme o tempo passa a habilidade vai aumentando em barrinhas que ficam ao redor da habilidade

- **Classificação:** Necessita de esclarecimentos
- **Motivo da não resolução:** Faz parte do sistema de magos, que ainda não existe no código. Trata do acúmulo em 3 níveis.
- **O que seria necessário:** Definir quais personagens são magos e entregar as #723–#728 como um projeto por etapas.

### #722 — Criar habilidade do carrinho de bomba para SrGuaxinim

- **Classificação:** Resolúvel (resolvida)
- **Problema:** SrGuaxinim não tinha a habilidade do carrinho-bomba.
- **Solução:** Nova habilidade: o carrinho corre pelo chão, explode no primeiro inimigo e toca `carExplosion.mp3`.
- **Testes:** TypeScript e ESLint sem erros. Testado no navegador: carrinho andou, bateu, explodiu e carregou o som.
- **Observações:** A issue só define o som. Dano (2x), recarga (12 s) e raio (160 px) são padrões meus para você revisar.
- **Pull Request:** [#768](https://github.com/yoshtempest/game-development/pull/768) · branch `feat/issue-722-bomb-kart`
- **Arquivos modificados (18):**
  - `src/components/Game/Battle/Buttons/SrGuaxinim/BombKart/index.tsx`
  - `src/components/Game/Battle/Entities/CharacterEffects.tsx`
  - `src/components/Game/Battle/Entities/srGuaxinim/BombKart/index.tsx`
  - `src/components/Game/Battle/Entities/srGuaxinim/BombKart/styles.module.css`
  - `src/components/Game/Battle/Entities/types.ts`
  - `src/components/Game/Scenes/Battle/components/Abilities/groups/srGuaxinim.tsx`
  - `src/components/Game/Scenes/Battle/components/Abilities/types.ts`
  - `src/components/Game/Scenes/Battle/hooks/useBattleEntitiesProps.ts`
  - `src/components/Game/Scenes/Battle/index.tsx`
  - `src/data/characters/srGuaxinim/abilities.ts`
  - `src/data/characters/srGuaxinim/bombKart.ts`
  - `src/hooks/battle/main/battleCombat/useBattleCombat.ts`
  - `src/hooks/battle/main/battleScene/useScene.ts`
  - `src/hooks/battle/player/characters/srGuaxinim/bombKart/types.ts`
  - `src/hooks/battle/player/characters/srGuaxinim/bombKart/useBombKart.ts`
  - `src/scenes/shared/types/battleScene.ts`
  - `src/utils/soundEffects.ts`
  - `src/utils/types/global.d.ts`

### #720 — Tá sem nada para fazer? E o personagem Sr Guaxinim, ele tem sprites mas tá sem as habilidades em, escreve as Issues ai pô

- **Classificação:** Não aplicável
- **Motivo da não resolução:** Fechada como concluída no GitHub.

### #719 — Adicionar animação para as esferas de Natsuki possuirem alguns feixes brancos que ficam girando ao redor delas, elas ficarão girando também

- **Classificação:** Não aplicável
- **Motivo da não resolução:** Fechada como concluída no GitHub.

### #718 — Para Samurion, sempre que ele entrar em uma forma diferente, o personagem fica idle e recebe um flash deixando o personagem todo branco

- **Classificação:** Bloqueada
- **Motivo da não resolução:** As formas do Samurion (Guts, Escanor, Diane) não existem no código, e a issue pede artes novas.
- **O que seria necessário:** As imagens de Escanor e Diane e a definição de quando cada forma entra.

### #717 — Apesar de possuir as sprites idleCrounched, walkCrounched e jump, a forma Vastolord de Marshadow não está as utilizando

- **Classificação:** Resolúvel (resolvida)
- **Problema:** A Forma Vastolord não usava os sprites de agachar e pular.
- **Solução:** Mapeamento dos sprites `idleCrounched`, `walkCrounched` e `jump` da forma.
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Pull Request:** [#767](https://github.com/yoshtempest/game-development/pull/767) · branch `fix/issue-717-vastolord-crouch-jump-sprites`
- **Arquivos modificados (1):**
  - `src/utils/paths/player/constants.ts`

### #716 — Laricell smokeBomb habilitie

- **Classificação:** Resolúvel (resolvida)
- **Problema:** A bomba cegava o inimigo na hora, sem arremesso.
- **Solução:** Sequência preThrow → throw → idle. A granada aparece em duas posições de mão, voa até os pés do inimigo e abre a fumaça. Só erra golpes quem está dentro dela, inclusive summons.
- **Testes:** TypeScript e ESLint sem erros. Testado no navegador: arremesso, voo e fumaça na ordem certa. O efeito de cegueira em si não foi medido.
- **Observações:** A cegueira agora vale por zona (170 px para cada lado): quem sai da fumaça volta a acertar. Conflita com a #744.
- **Pull Request:** [#766](https://github.com/yoshtempest/game-development/pull/766) · branch `feat/issue-716-laricell-smoke-bomb`
- **Arquivos modificados (23):**
  - `src/components/Game/Battle/Entities/BabidiEntities.tsx`
  - `src/components/Game/Battle/Entities/Laricell/SmokeBombSprite.tsx`
  - `src/components/Game/Battle/Entities/Laricell/index.tsx`
  - `src/components/Game/Battle/Entities/Laricell/styles.module.css`
  - `src/data/battle/animationFlow.ts`
  - `src/data/characters/abilityFactories/groups/abilities1.ts`
  - `src/data/characters/laricell/laricell.ts`
  - `src/gameRules/battle/laricell/npcControl.ts`
  - `src/gameRules/battle/playerStates/constants/defense.ts`
  - `src/hooks/battle/main/battleCombat/useBattleCombat.ts`
  - `src/hooks/battle/main/battleEntities/types.ts`
  - `src/hooks/battle/main/battleEntities/useBattleEntities.ts`
  - `src/hooks/battle/npc/ai/useAi.ts`
  - `src/hooks/battle/player/characters/laricell/types.ts`
  - `src/hooks/battle/player/characters/laricell/useLaricellAbilities.ts`
  - `src/hooks/battle/player/characters/laricell/useSmokeBomb.ts`
  - `src/hooks/battle/summon/ai/types.ts`
  - `src/hooks/battle/summon/ai/useAi.ts`
  - `src/utils/paths/resolve/characterSprites/index.ts`
  - `src/utils/paths/resolve/characterSprites/laricell.ts`
  - `src/utils/paths/resolve/resolveBattleSprite.ts`
  - `src/utils/types/battle/npcControl.ts`
  - `src/utils/types/global.d.ts`

### #715 — Cadê as magias da personagem Camy Kaze e do personagem Levy? Crie as issues, planeje e faça, vamos

- **Classificação:** Necessita de esclarecimentos
- **Motivo da não resolução:** As magias de Camy Kaze e Levy não estão definidas.
- **O que seria necessário:** Lista de magias, efeitos e sprites de cada um.

### #714 — Olha um pouco a personagem de Larissa pra tu ver se não acha mt problema

- **Classificação:** Necessita de esclarecimentos
- **Motivo da não resolução:** Não diz qual é o problema da personagem.
- **O que seria necessário:** Descrever o que está errado na Larissa.

### #713 — Adicionar habilidade de sair raios lasers pelos olhos de MachineGama, já tem a habilidade mas tá faltando as sprites

- **Classificação:** Resolúvel (resolvida)
- **Problema:** Faltava o laser dos olhos do Machine Gama.
- **Solução:** Novo laser seguindo as três regras do AGENTS.md: nasce na entidade, causa dano e empurra por tick, é revelado até o alvo.
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Observações:** Os números são padrões meus e precisam da sua revisão: 2 s de duração, 0,25x de dano a cada 100 ms, recuo de 8 px, recarga de 10 s. Conflita com a #712.
- **Pull Request:** [#765](https://github.com/yoshtempest/game-development/pull/765) · branch `feat/issue-713-machine-gama-eye-laser`
- **Arquivos modificados (16):**
  - `src/components/Game/Battle/Entities/Babidi/MachineGamaLaser/index.tsx`
  - `src/components/Game/Battle/Entities/Babidi/MachineGamaLaser/styles.module.css`
  - `src/components/Game/Battle/Entities/CharacterEffects.tsx`
  - `src/components/Game/Battle/Entities/types.ts`
  - `src/components/Game/Scenes/Battle/components/Abilities/groups/babidi.tsx`
  - `src/components/Game/Scenes/Battle/components/Abilities/types.ts`
  - `src/components/Game/Scenes/Battle/hooks/useBattleEntitiesProps.ts`
  - `src/components/Game/Scenes/Battle/index.tsx`
  - `src/data/characters/babidi/abilities.ts`
  - `src/data/characters/babidi/index.ts`
  - `src/gameRules/battle/characters/babidi/machineGamaLaser.ts`
  - `src/hooks/battle/main/battleCombat/useBattleCombat.ts`
  - `src/hooks/battle/main/battleScene/useScene.ts`
  - `src/hooks/battle/player/characters/babidi/machineGamaLaser/types.ts`
  - `src/hooks/battle/player/characters/babidi/machineGamaLaser/useMachineGamaLaser.ts`
  - `src/hooks/battle/useAbilityShortcuts.ts`

### #712 — O jogador só está conseguindo fazer MachineGama subir uma vez em Y

- **Classificação:** Resolúvel (resolvida)
- **Problema:** O voo do Machine Gama dependia de cliques para cima e só subia uma vez.
- **Solução:** Botão "Ativar propulsores": liga e desliga a flutuação, ignorando a gravidade. Dois toques para baixo também desligam.
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Observações:** Conflita com a #713 (mesmos arquivos).
- **Pull Request:** [#764](https://github.com/yoshtempest/game-development/pull/764) · branch `feat/issue-712-machine-gama-thrusters`
- **Arquivos modificados (13):**
  - `src/components/Game/Entities/Player/Battle/hooks/battleSpriteHelpers.ts`
  - `src/components/Game/Scenes/Battle/components/Abilities/groups/babidi.tsx`
  - `src/components/Game/Scenes/Battle/components/Abilities/types.ts`
  - `src/components/Game/Scenes/Battle/index.tsx`
  - `src/data/characters/babidi/abilities.ts`
  - `src/data/characters/babidi/index.ts`
  - `src/hooks/battle/main/battleCombat/useBattleCombat.ts`
  - `src/hooks/battle/main/battleScene/useScene.ts`
  - `src/hooks/battle/player/characters/babidi/domainExpansion/useBabidiDomainExpansion.ts`
  - `src/hooks/battle/player/useMovement.ts`
  - `src/hooks/battle/useAbilityShortcuts.ts`
  - `src/hooks/battle/utilities/useGravity.ts`
  - `src/utils/types/global.d.ts`
