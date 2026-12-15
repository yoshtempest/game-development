# Candidatos a refatoração (100 arquivos)

Lista priorizada por **tamanho (linhas)** e **facilidade de refatoração**.
Critério de "fácil": arquivo com responsabilidades separáveis de forma mecânica
(extrair subcomponentes/seções, dividir dados por domínio, mover helpers para
módulos vizinhos, quebrar switch/mapas grandes) sem mexer em timing de batalha,
sincronização online, IA de NPC em runtime ou no núcleo de combate.

## Fora da lista (difíceis / alto risco)
Não incluídos de propósito (núcleo de batalha, sync online, IA e fluxos sensíveis):
- `src/hooks/battle/main/battleCombat/useBattleCombat.ts`
- `src/hooks/battle/main/battleScene/useScene.ts`
- `src/hooks/battle/main/battleCore/useBattleCore.ts`
- `src/hooks/battle/main/battleSystem/useSystem.ts`
- `src/hooks/battle/main/battleDamage/useBattleDamage.ts`
- `src/hooks/battle/main/battleCombatActions/useBattleCombatActions.ts`
- `src/hooks/battle/npc/ai/useAi.ts`
- `src/hooks/battle/summon/ai/useAi.ts`
- `src/hooks/battle/summon/allyAI/useAllyAI.ts`
- `src/hooks/battle/npc/npc/useNpc.ts`
- `src/hooks/battle/player/player/usePlayer.ts`
- `src/hooks/battle/pvp/usePvpDomainClash.ts`
- `src/hooks/battle/pvp/usePvpMatch.ts`
- `src/hooks/battle/onlineBattle/*` e `src/hooks/battle/useBattleNet.ts` (protocolo/sync)
- `src/services/gameroom/client.ts` e `src/services/gameroom/channel.ts` (contrato do relay)
- `src/utils/types/global.d.ts` (hub de tipos; refatorar exige migração ampla)

## Lista (100)

| # | Arquivo | Linhas | Por que é fácil / corte sugerido |
|---|---|---:|---|
| 1 | `src/components/Game/Scenes/Battle/index.tsx` | 1349 | Componente de composição grande: extrair blocos JSX (HUD/overlays/modais/camadas) para subcomponentes e mover wiring de props para helpers locais. |
| 2 | `src/components/Game/Scenes/Battle/components/Abilities/index.tsx` | 913 | Painel de habilidades: dividir por personagem/grupo de botões em arquivos `Abilities/<Char>.tsx`. |
| 3 | `src/components/Game/Scenes/Explore/index.tsx` | 804 | Cena de exploração: extrair camadas (mapa, NPCs, remotos, overlays, input) em subcomponentes. |
| 4 | `src/hooks/scene/foodPlateEncounter/useFoodPlateEncounter.ts` | 535 | Hook de encontro: separar máquina de estados/handlers (spawn, diálogo, recompensa) em módulos puros + hook fino. |
| 5 | `src/contexts/PlayerContext/index.tsx` | 535 | Provider grande: separar estado, ações e seletores em arquivos (`state.ts`, `actions.ts`, `context.ts`). |
| 6 | `src/data/npc/cards.ts` | 497 | Dados estáticos: dividir por região/categoria de NPC em arquivos e agregar em `index.ts`. |
| 7 | `src/contexts/Progress/CharacterProgressContext.tsx` | 454 | Contexto de progresso: extrair reducers/helpers de XP/nível/stats para `utils/` ou módulo local. |
| 8 | `src/contexts/OnlineContext.tsx` | 446 | Contexto: separar tipos, estado de sala/presença e ações em módulos; manter API do hook. |
| 9 | `src/hooks/menu/config/useConfigSelection.ts` | 438 | Menu de config: quebrar por aba/seção (áudio, diálogo, batalha, conteúdo) em hooks menores. |
| 10 | `src/components/Game/Battle/Entities/index.tsx` | 422 | Render de entidades: separar grupos (player, NPC, summons, projéteis, remotos) em componentes. |
| 11 | `src/data/battle/config.ts` | 401 | Config de batalha: dividir por arena/NPC em arquivos `config/<npc>.ts` e montar mapas. |
| 12 | `src/contexts/Navbar/TitleContext.tsx` | 401 | Contexto de títulos: extrair regras de desbloqueio/progresso para funções puras. |
| 13 | `src/data/titles/index.ts` | 381 | Tabela de títulos: particionar por categoria (batalha, exploração, profissão etc.). |
| 14 | `src/components/Game/Navbar/ExploreNavbar/Inventory/InventoryTab.tsx` | 379 | UI grande: extrair grid, tooltip, ações e filtros em subcomponentes. |
| 15 | `src/hooks/battle/useBattleStageSetup.ts` | 367 | Setup de stage: separar montagem de NPC/arena/escala em funções puras por responsabilidade. |
| 16 | `src/pages/Admin/useAdminPanel.ts` | 361 | Hook de admin: dividir por aba (quests, NPCs, personagens, saves) em hooks dedicados. |
| 17 | `src/contexts/Navbar/EquipmentContext.tsx` | 352 | Contexto: extrair cálculo de bônus/equipar/desequipar para helpers puros. |
| 18 | `src/components/Game/GameApp.tsx` | 351 | Orquestrador: extrair blocos (boot/save sync, presença online, listeners de batalha) em hooks/componentes. |
| 19 | `src/legacy/babidiPortals/hooks/portalTravel/usePortalTravel.ts` | 348 | Legado isolado: dividir etapas de viagem/validação em funções menores (baixo risco, escopo fechado). |
| 20 | `src/components/Game/Social/SocialOverlay.tsx` | 344 | Overlay: extrair convites, PVP, presença e modais em subcomponentes. |
| 21 | `src/components/Game/Entities/Npc/Battle/index.tsx` | 340 | Render NPC de batalha: separar sprite, barra, efeitos e indicadores em componentes. |
| 22 | `src/components/Game/Entities/Player/Battle/hooks/useBattleSprite.ts` | 338 | Hook de sprite: quebrar resolução de estado/animação/offset em funções puras por domínio. |
| 23 | `src/services/npc/attacks/manim/index.ts` | 332 | Ataque de NPC: separar fases/padrões em arquivos por fase (mesmo padrão de `maugrelo`). |
| 24 | `src/hooks/menu/useSave.ts` | 328 | Hook de menu: separar construção de itens, ações de slot e bindings de teclado. |
| 25 | `src/components/Game/Navbar/ExploreNavbar/Player/index.tsx` | 323 | Tela de jogador: extrair cards/seções (perfil, stats, aparência) em componentes. |
| 26 | `src/components/Game/Navbar/BattleNavbar/Settings/index.tsx` | 321 | UI de settings: dividir seções/controles em componentes pequenos. |
| 27 | `src/features/jomasioEntrance/index.tsx` | 318 | Feature de cena: separar overlays/modais/handlers em módulos (`overlays.tsx`, `handlers.ts`). |
| 28 | `src/legacy/babidiPortals/hooks/portals/usePortals.ts` | 312 | Legado isolado: quebrar CRUD/estado de portais em funções auxiliares. |
| 29 | `src/services/npc/attacks/planetarySisters/index.ts` | 308 | Ataque de NPC: dividir por fase/irmã em arquivos separados. |
| 30 | `src/data/equipment/weapons/blades.ts` | 306 | Dados: dividir por tier/raridade em arquivos e reexportar. |
| 31 | `src/hooks/battle/rewards/useRewards.ts` | 300 | Recompensas: extrair cálculo de loot/xp/drop em funções puras testáveis (futuro). |
| 32 | `src/hooks/battle/loot/battleLoot/useBattleLoot.ts` | 299 | Loot: separar montagem de opções, rolagem e aplicação em módulos. |
| 33 | `src/gameRules/mercantile/mercantile.ts` | 299 | Regras mercantis: separar geração de ofertas, validação e pricing em arquivos. |
| 34 | `src/hooks/player/useKeyboardMovement.ts` | 296 | Input: separar mapeamento de teclas, estado pressionado e dispatch em helpers. |
| 35 | `src/legacy/babidiPortals/hooks/portalFlow/usePortalFlow.ts` | 295 | Legado isolado: quebrar fluxo em etapas nomeadas. |
| 36 | `src/gameRules/battle/playerStates/constants.ts` | 293 | Constantes/tabelas: particionar por domínio (status, animação, flags). |
| 37 | `src/scenes/shared/types.ts` | 291 | Tipos compartilhados: dividir por domínio (scene, dialogue, battle api) em arquivos de tipo. |
| 38 | `src/data/items/profession/weights.ts` | 290 | Dados: dividir por tier/material em arquivos menores. |
| 39 | `src/contexts/Navbar/PlayTimeContext.tsx` | 290 | Contexto: extrair persistência/formatador/contagem em helpers. |
| 40 | `src/data/items/profession/fishes.ts` | 286 | Dados: dividir por região/raridade. |
| 41 | `src/data/characters/abilityFactories/index.ts` | 285 | Fábricas: separar por tipo de habilidade (ativa/passiva/buff) em módulos. |
| 42 | `src/data/items/chests/chests.ts` | 284 | Dados: dividir por tipo de baú. |
| 43 | `src/contexts/Item/GroundItemContext.tsx` | 279 | Contexto: extrair persistência/normalização/spawn de item em helpers. |
| 44 | `src/data/items/profession/ores.ts` | 277 | Dados: dividir por tier. |
| 45 | `src/data/items/profession/woods.ts` | 275 | Dados: dividir por tier. |
| 46 | `src/components/Game/Navbar/ExploreNavbar/Multiplayer/index.tsx` | 267 | Tela grande: extrair abas Amigos/Guilda/Ranking em componentes. |
| 47 | `src/hooks/menu/equipment/useEquipment.ts` | 265 | Hook de menu: separar seleção, comparação e equipar/desequipar. |
| 48 | `src/components/Game/Navbar/ExploreNavbar/Pets/index.tsx` | 260 | Tela de pets: extrair lista, detalhes e ações em subcomponentes. |
| 49 | `src/gameRules/battle/petSkill/petSkill.ts` | 257 | Regras: separar por tipo de skill/efeito em módulos puros. |
| 50 | `src/components/Game/Entities/Player/Battle/index.tsx` | 253 | Render do player em batalha: separar aura/efeitos/sprite/hitbox visual. |
| 51 | `src/data/equipment/bags.ts` | 252 | Dados: dividir por tier/capacidade. |
| 52 | `src/utils/paths/resolve/resolveBattleSprite.ts` | 249 | Resolução de sprite: quebrar por entidade/estado em funções menores com tabela. |
| 53 | `src/data/dialogues/firstCutscene.ts` | 244 | Diálogo grande: dividir por blocos/cenas e compor. |
| 54 | `src/hooks/menu/useInventory.ts` | 240 | Hook de inventário: separar seleção, uso, descarte e ordenação. |
| 55 | `src/features/pcRoom/index.tsx` | 240 | Feature: extrair overlays/handlers de interação em módulos. |
| 56 | `src/hooks/menu/pets/usePetDetail.ts` | 238 | Hook: separar cálculos de atributos/ações em helpers. |
| 57 | `src/features/cafeteria/index.tsx` | 232 | Feature: extrair modais/handlers/condições em módulos. |
| 58 | `src/data/equipment/weapons/staffs.ts` | 230 | Dados: dividir por tier. |
| 59 | `src/contexts/Navbar/InventoryContext.tsx` | 228 | Contexto: extrair operações de item (add/remove/stack/sort) para serviço/helper. |
| 60 | `src/data/equipment/pants.ts` | 227 | Dados: dividir por tier/material. |
| 61 | `src/data/equipment/accessories.ts` | 227 | Dados: dividir por tipo (anel, colar, etc.). |
| 62 | `src/data/equipment/chestplates.ts` | 226 | Dados: dividir por tier/material. |
| 63 | `src/data/equipment/helmets.ts` | 225 | Dados: dividir por tier/material. |
| 64 | `src/data/bestiary/jomasio.ts` | 224 | Bestiário: dividir por área/bioma. |
| 65 | `src/data/equipment/boots.ts` | 223 | Dados: dividir por tier/material. |
| 66 | `src/data/professions/woodLevels.ts` | 222 | Tabela de níveis: dividir por faixa de nível ou gerar por função. |
| 67 | `src/components/Game/Navbar/ExploreNavbar/Saves/ReplayList/index.tsx` | 222 | Lista de replays: extrair item de replay, filtros e ações. |
| 68 | `src/data/equipment/weapons/books.ts` | 221 | Dados: dividir por tier. |
| 69 | `src/data/equipment/weapons/bows.ts` | 218 | Dados: dividir por tier. |
| 70 | `src/services/combat/combatService.ts` | 218 | Serviço: separar cálculo de dano, crítico, elemento e utilitários em módulos. |
| 71 | `src/contexts/Navbar/QuestContext.tsx` | 218 | Contexto: extrair normalização/progresso/claim para helpers puros. |
| 72 | `src/data/characters/domainExpansions.ts` | 217 | Dados: dividir por personagem. |
| 73 | `src/components/Game/Navbar/ExploreNavbar/Bestiary/index.tsx` | 217 | Tela: extrair lista, detalhe e filtros em subcomponentes. |
| 74 | `src/hooks/menu/professions/useProfessionDetail.ts` | 216 | Hook: separar cálculo de progresso/receitas/ações. |
| 75 | `src/contexts/Transition/TransitionContext.tsx` | 215 | Contexto: separar estado de transição e API de controle. |
| 76 | `src/services/engine/sceneEventService.ts` | 213 | Service de eventos: dividir handlers por tipo de evento em mapa/arquivos. |
| 77 | `src/hooks/menu/quest/useQuestMenu.ts` | 213 | Hook de menu: separar filtros, seleção e ações de claim/rastreio. |
| 78 | `src/components/Game/Controls/Movement/Joystick/index.tsx` | 212 | Controle: extrair cálculo de vetor, deadzone e render. |
| 79 | `src/services/content/contentPackService.ts` | 211 | Service: separar registro, validação e aplicação de packs. |
| 80 | `src/data/quests/battle.ts` | 211 | Quests: dividir por arco/categoria. |
| 81 | `src/data/equipment/drops.ts` | 204 | Dados: dividir por fonte/NPC/tier. |
| 82 | `src/utils/types/npc/npc.ts` | 203 | Tipos: separar por domínio (stats, spawn, runtime, attack payload). |
| 83 | `src/components/Game/Notification/XpProfession/index.tsx` | 203 | Notificação: extrair item animado e container de fila. |
| 84 | `src/hooks/battle/stats/useStats.ts` | 202 | Hook de stats: separar cálculo derivado e sincronização. |
| 85 | `src/features/director/index.tsx` | 202 | Feature: extrair painéis/ações em módulos. |
| 86 | `src/data/professions/weightLevels/constants.ts` | 201 | Tabela: quebrar por faixa/gerar por função. |
| 87 | `src/components/Game/Scenes/Base/index.tsx` | 201 | Base de cena: extrair montagem de providers/handlers opcionais. |
| 88 | `src/hooks/container/useContainer.ts` | 200 | Hook: separar operações de abrir/mover/empilhar em helpers. |
| 89 | `src/components/Game/Navbar/ExploreNavbar/Saves/index.tsx` | 199 | UI: extrair card de slot e barra de ações em componentes. |
| 90 | `src/components/Game/Navbar/ExploreNavbar/Guild/index.tsx` | 198 | UI: extrair painel de membros, convites e chat em subcomponentes. |
| 91 | `src/data/equipment/storage.ts` | 197 | Dados: dividir por tipo de storage. |
| 92 | `src/contexts/NotificationContext.tsx` | 197 | Contexto: extrair fila/timer/tipos para módulo separado. |
| 93 | `src/hooks/menu/config/useConfigActions.ts` | 194 | Hook: separar ações por grupo de configuração. |
| 94 | `src/contexts/Item/TombstoneContext.tsx` | 193 | Contexto: extrair normalização/persistência de tombstones. |
| 95 | `src/components/Game/Battle/Buttons/AbilityButton/index.tsx` | 193 | Botão: separar lógica de cooldown/estado visual do JSX. |
| 96 | `src/utils/api.ts` | 192 | API client: dividir por domínio (`auth.ts`, `friends.ts`, `guild.ts`, `ranked.ts`, `save.ts`). |
| 97 | `src/services/npc/attacks/neimito.ts` | 192 | Ataque: separar padrões/fases em funções nomeadas/arquivos. |
| 98 | `src/contexts/Progress/PetProgressContext.tsx` | 191 | Contexto: extrair cálculos de XP/afinidade/evolução para helpers. |
| 99 | `src/components/Game/ProgressBar/index.tsx` | 191 | Componente visual: extrair variantes (hp/xp/block) ou configuração por props. |
| 100 | `src/pages/Admin/components/AdminQuests/index.tsx` | 157 | UI admin: extrair tabela, filtros e painel de detalhes (arquivo já denso em responsabilidade). |

## Como usar
- Começar pelos itens **1-6, 9, 14, 18, 20, 24-26, 46, 57, 66, 73, 88-90, 96, 100** (refactors bem mecânicos, baixo risco).
- Em arquivos de `data/*`, preferir split por categoria + `index.ts` agregador (sem mudar shape).
- Em hooks/componentes, extrair primeiro helpers puros/tipos/subcomponentes sem alterar comportamento.
- Depois de cada lote: `npm run type-check` e `npm run lint` (ignorando erros do refactor de battle em andamento, se houver).
