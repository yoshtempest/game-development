import { QUESTS } from "@/data/quests";
import { ITEMS } from "@/data/items";
import { FLAGS } from "@/data/flags";
import { NPC_CLASSES } from "@/data/npc";
import type { RewardId as RewardIdDef } from "@/data/rewards";
import type { EquipmentId as EquipmentIdDef } from "@/data/equipment";
import type {
  Quest as QuestDef,
  QuestType as QuestTypeDef,
  QuestRewardsType as QuestRewardsTypeDef,
  QuestFrequency as QuestFrequencyDef,
} from "@/utils/types/player/quest";
import type { SceneNPCData as SceneNpcDataDef } from "@/utils/types/maps/exploreScene";
import type {
  EquipmentRank as EquipmentRankDef,
  EquipmentSlot as EquipmentSlotDef,
} from "@/utils/types/player/equipment";
import type { Condition } from "@/utils/types/maps/conditions";
import type { Character as CharacterDef } from "@/utils/types/player/player";
import type { DamageKind as DamageKindDef } from "@/utils/types/battle/damageKind";
import type { PlayerStatus as PlayerStatusDef } from "@/utils/types/battle/status";
import type { NewPlayerStatus as NewPlayerStatusDef } from "@/utils/types/battle/status";
import type { NPCDirection } from "@/utils/types/npc/npc";
import type { YvelWeapon as YvelWeaponDef } from "@/data/characters/yvel/yvelWeapons";

export {};

declare global {
  // ── Primitives ──────────────────────────────────────────
  type LastPage = string | undefined;
  type Direction = "up" | "down" | "left" | "right";

  // ── IDs (derivados de dados estáticos) ──────────────────
  type QuestId = Extract<keyof typeof QUESTS, string>;
  type ItemId = Extract<keyof typeof ITEMS, string>;
  type FlagId = Extract<keyof typeof FLAGS, string>;
  type NpcType = keyof typeof NPC_CLASSES;
  type CharacterId = CharacterDef;
  type EquipmentId = EquipmentIdDef;
  type RewardId = RewardIdDef;

  // ── Geometria ───────────────────────────────────────────
  type Position = { x: number; y: number };
  type ExplorePosition = {
    x: number;
    y: number;
    direction: Direction;
  };
  type PlayerPosition = {
    gridX: number;
    gridY: number;
    direction: Direction;
  };
  type ReplayViewportSize = {
    width: number;
    height: number;
  };

  // ── Stats (repetido em equipment, character, titles) ──
  type StatBlock = {
    hp: number;
    strength: number;
    /**
     * Técnica: dano das habilidades ativas de natureza física. Substituiu a
     * antiga `intelligence`, que alimentava todos os specials.
     */
    technique: number;
    /**
     * Espírito: dano das habilidades de natureza mágica e energia máxima.
     * Separado de `technique` porque o special declara de qual dos dois se
     * alimenta — see `SPECIAL_DMG_STAT` em `data/characters/abilities.ts`.
     */
    spirit: number;
    /**
     * Redução de cooldown bruta, em pontos percentuais. Passa pela curva
     * `getCooldownReduction`, então somar mais fontes rende cada vez menos e
     * o teto efetivo é 90%.
     */
    cooldownReduction: number;
    /**
     * Armadura base: conta para as DUAS colunas (física e mágica). As chaves
     * abaixo são o excedente de quem blindar só um lado — `physicalArmor`
     * (couro/placas) e `magicalArmor` (barreira arcana).
     */
    armor: number;
    physicalArmor?: number;
    magicalArmor?: number;
    shield: number;
    /**
     * Vampirismo: cura de N% do dano causado, só em ATAQUE BÁSICO. O special, o
     * dash e as habilidades não contam — para isso existe `universalVampirism`.
     */
    vampirism: number;
    /**
     * Vampirismo universal: cura de N% de QUALQUER dano que o jogador cause —
     * ataque básico, special, dash, habilidades e reflexão de dano. Não paga por
     * dano de terceiros (DoT, pets, aliados).
     */
    universalVampirism: number;
    reflect: number;
    tenacity: number;
    luck: number;
    maxHpDamage: number;
    trueDamage: number;
  };

  // ── Áudio / Transição ──────────────────────────────────
  type AudioConfig = {
    src: string;
    loop?: boolean;
    volume?: number;
  };

  type Transition = {
    positions: Position[];
    to: string;
  };

  // ── Diálogo ────────────────────────────────────────────
  // Valores existentes em public/assets/player/<char>/expressions/.
  type DialogueExpression =
    | "angry"
    | "angryFront"
    | "crossArms"
    | "default"
    | "desperate"
    | "disgust"
    | "good"
    | "happy"
    | "hungry"
    | "ops"
    | "victory"
    | "defeat"
    | "rascal"
    | "special"
    | "talking"
    | "why"
    | "x1";

  type Dialogue = {
    src?: string;
    name: string;
    message: string;
    isPlayer?: boolean;
    expression?: DialogueExpression;
    soundSrc?: string;
    autoAdvanceOnSound?: boolean;
    /**
     * Disparado quando o jogador confirma a linha. Retornar `false` segura o
     * avanço: a linha só libera para a fala seguinte quando algo chamar `next()`
     * de novo. É o ponto de apoio para cutscenes em que um retrato precisa
     * terminar uma animação antes do NPC voltar a falar (ex.: o teleport do
     * Victor na abertura do tutorial de Config). O callback roda uma vez por
     * linha, então quem retoma o diálogo não o executa outra vez.
     */
    onConfirm?: () => boolean | void;
  };

  // ── Scene system ───────────────────────────────────────
  type SceneId =
    | "one"
    | "two"
    | "jailson-one"
    | "jailson-two"
    | "three"
    | "four"
    | "five"
    | "six"
    | "seven"
    | "eight"
    | "nine"
    | "afterpcroom-one"
    | "left-one"
    | "center-one"
    | "center-two"
    | "center-front"
    | "thirdclass"
    | "hell"
    | "secret-passage"
    | "footballcourt"
    | "pandemony";

  type SceneTile = {
    x: number;
    y: number;
    route?: string;
    getRoute?: (
      player: ExplorePosition,
      quests: Quest[],
      flags: FlagId[],
    ) => string | null;
    requiredQuest?: QuestId;
    blockedMessage?: string;
  };

  type SceneSign = {
    x: number;
    y: number;
    message: string;
  };

  type ScenePlateData = {
    src: string;
    gridX: number;
    gridY: number;
    message?: string;
  };

  type SceneCutscene = {
    videoSrc: string;
    npcGridX: number;
    npcGridY: number;
  };

  type SceneEvent =
    | { type: "openModal"; modal: "class" }
    | { type: "navigate"; to: string; delay?: number }
    | { type: "playSound"; src: string; volume?: number }
    | { type: "setFlag"; flagId: FlagId }
    | { type: "log"; message: string }
    | { type: "progressQuest"; id: QuestId; value: number }
    | { type: "giveQuest"; questId: QuestId }
    | { type: "addItem"; itemId: ItemId }
    | { type: "removeItem"; itemId: ItemId }
    /** Entrega item a NPC com toast: remove do inventário e exibe notificação. */
    | { type: "giveItem"; itemId: ItemId; npcName?: string }
    /** NPC entrega item ao jogador com toast: adiciona ao inventário e exibe notificação com imagem do NPC. */
    | {
        type: "npcGiveItem";
        itemId: ItemId;
        npcName: string;
        npcImage?: string;
      }
    | { type: "prepareTombstone"; locationId: string }
    | {
        type: "conditional";
        condition: Condition;
        then: SceneEvent[];
        else?: SceneEvent[];
      };

  type DialogueContext = {
    quests: Quest[];
    items: { id: ItemId }[];
    flags: FlagId[];
    character: CharacterId;
    lastPage?: LastPage;
    dialogueIndex?: number;
  };

  type NpcSrcResolver = (context: DialogueContext) => string;

  type SceneNPCData = SceneNpcDataDef;

  type ExploreSceneProps = {
    name?: string;
    map: number[][];
    heightMap?: number[][];
    dialogueData?: Dialogue[] | ((context: DialogueContext) => Dialogue[]);
    nextRoute?: string;
    initialPosition?:
      ExplorePosition | ((lastPage?: LastPage) => ExplorePosition);
    npcs?: SceneNPCData[];
    plates?: ScenePlateData[];
    audio?: AudioConfig;
    transitions?: Transition[];
    signs?: SceneSign[];
    onInteract?: (tile: number, x: number, y: number) => boolean;
    autoStartDialogue?: boolean | ((context: DialogueContext) => boolean);
    cutscene?: SceneCutscene;
    onFinish?: () => void;
    className?: string;
    lastPage?: LastPage;
    backgroundSize?: string;
    scaleFix?: number;
    tombstoneLocationId?: string;
  };

  type SceneConfig = Omit<ExploreSceneProps, "onInteract" | "className"> & {
    id: SceneId;
    background?: string;
    events?: SceneEvent[];
    tiles?: SceneTile[];
    plates?: ScenePlateData[];
    signs?: SceneSign[];
    /** Lugar em que se perder faz parte: nem com o mapa na mochila ele aparece. */
    hideMiniMap?: boolean;
  };

  // ── NPC ─────────────────────────────────────────────────
  type NPCClass =
    "common" | "rare" | "epic" | "boss" | "legendary" | "supreme" | "omega";
  type NpcDifficulty = "easy" | "medium" | "hard" | "insano";
  type EquipmentRank = EquipmentRankDef;

  /** HP de projéteis destrutíveis (attack do jogador, colisão, NPC). */
  type ProjectileHp = {
    /** Identidade estável do projétil (alvo da Killer Queen, key do React). */
    id: string;
    hp: number;
    maxHp: number;
    /** Indestrutível: não pode ser destruído nem cortado (ex: esfera do Natsuki). */
    indestructible: boolean;
    /**
     * Natureza do dano ao acertar o player: decide qual coluna de armadura ele
     * fura. Ausente = física. Quem cria o projétil declara uma vez.
     */
    damageType?: DamageKindDef;
  };

  /**
   * Status que o projétil pode aplicar no player ao acertar. Mora no dado do
   * projétil (e não no NPC) porque o acerto é resolvido longe da IA, no loop
   * de projéteis — só o projétil sabe que acertou. A rolagem da chance é feita
   * uma vez por acerto, e a aplicação passa por `applyPlayerStatus`.
   */
  type ProjectileOnHitStatus = {
    status: NewPlayerStatusDef;
    /** Probabilidade (0–1) de aplicar o status a cada acerto. */
    chance: number;
  };

  type ProjectileCommon = ProjectileHp & {
    variant: "common";
    x: number;
    y: number;
    startX: number;
    startY: number;
    dirX: number;
    dirY: number;
    sprite?: string;
    createdAt: number;
    state: "walk" | "idle";
    canCrouchDodge?: boolean;
    landsOnGround?: boolean;
    /**
     * Devolvido pelo escudo do Babidi (#314): passa a voar contra o NPC e não
     * acerta mais o jogador.
     */
    reflected?: boolean;
    onHitStatus?: ProjectileOnHitStatus;
  };

  type ProjectilePull = ProjectileHp & {
    variant: "pull";
    x: number;
    y: number;
    startX: number;
    startY: number;
    dirX: number;
    dirY: number;
    sprite?: string;
    createdAt: number;
    state: "walk" | "idle";
    pullTargetX: number;
  };

  type FallingSpear = {
    x: number;
    y: number;
    hit?: boolean;
  };

  type ProjectileRain = ProjectileHp & {
    variant: "rain";
    x: number;
    y: number;
    startX: number;
    startY: number;
    createdAt: number;
    sprite?: string;
    warningStartTime: number;
    warningDuration: number;
    spears: FallingSpear[];
  };

  /** Projétil cortado pelo ataque normal do Marshadow, dividido em duas partes. */
  type ProjectileCut = ProjectileHp & {
    variant: "cut";
    x: number;
    y: number;
    startX: number;
    startY: number;
    sprite?: string;
    createdAt: number;
    state: "idle";
    /** Fragmento superior (sobe, ~135°). */
    upper: { x: number; y: number };
    /** Fragmento inferior (desce, ~225°). */
    lower: { x: number; y: number };
    upperDirX: number;
    upperDirY: number;
    lowerDirX: number;
    lowerDirY: number;
  };

  /**
   * Projétil terrestre: rasteja rente ao chão, na horizontal, na direção que o
   * NPC encara até a ponta do mapa. Agachar **não** desvia — a hitbox abaixada
   * só engana projétil aéreo (regra `gameRules/npc/projectile/crouchDodge`);
   * dash continua sendo i-frame para qualquer elevação.
   *
   * É o tipo da burst do hungryKing (fase 2). Com `detonatesOnHit` o impacto
   * vira explosão (dano de impacto + push, via `onBurstHit`) e o projétil troca
   * para `impactSprite` antes de sumir; sem ele, o impacto é dano direto de
   * projétil comum e o projétil some na hora.
   */
  type ProjectileGround = ProjectileHp & {
    variant: "ground";
    x: number;
    y: number;
    dirX: number;
    createdAt: number;
    sprite: string;
    /** Impacto detona em explosão. Ausente = dano direto e o projétil some. */
    detonatesOnHit?: boolean;
    /** Sprite do estrago ao detonar (fallback no próprio sprite sem ele). */
    impactSprite?: string;
    /** true quando já atingiu o jogador — no modo detona, inicia o estrago. */
    impacted: boolean;
    impactedAt?: number;
  };

  type Projectile =
    | ProjectileCommon
    | ProjectilePull
    | ProjectileRain
    | ProjectileCut
    | ProjectileGround;

  // ── Player ──────────────────────────────────────────────
  // PlayerState é a união de dois blocos semânticos: `PlayerCanActState` (o
  // jogador conduz o personagem) e `PlayerCantActState` (o estado trava o
  // jogador — reação, defesa ou habilidade em andamento). Cada bloco é a união
  // dos grupos abaixo, que por sua vez dão nome às famílias de estados.
  //
  // Os `Set`s e predicados desses grupos ficam em
  // `src/gameRules/battle/playerStates.ts` — nenhum outro arquivo deve repetir
  // a lista de literais. `animationFlow` é `Record<PlayerState, …>` exaustivo,
  // então um estado novo sem entrada quebra a compilação.

  /** Locomoção no chão (a variante `pre*` é o windup da animação). */
  type PlayerMoveState = "walk" | "preWalk" | "run" | "preRun";
  /** Agachado — abaixa a hitbox, golpes altos passam por cima. */
  type PlayerCrouchState = "idleCrounched" | "walkCrounched";
  /**
   * Cura do natsuki em duas poses: `heal` (cura fraca, `heal.webp`) e `heal2`
   * (cura de pelo menos 5% da vida máxima, `heal2.webp` + efeito na cabeça).
   */
  type PlayerHealState = "heal" | "heal2";
  /** Espera / recuperação. */
  type PlayerIdleState = "idle" | PlayerHealState;
  /**
   * Emote/taunt: ação sem dano que reaproveita os sprites `idle2.webp` e
   * `idle3.webp` da pasta `idle/`. Fica em `PlayerCanActState` porque qualquer
   * outra ação do jogador precisa interromper a pose na hora.
   */
  type PlayerEmoteState = "idle2" | "idle3" | "sitting";
  /** No ar — a gravidade está no comando. */
  type PlayerAirState = "preJump" | "jump" | "falling" | "fallingAttack";
  /** Habilidade ativa usada no ar (o windup `preAbility*` desce/segura no ar). */
  type PlayerAirAbilityState =
    "preAbilityInAir" | "abilityInAir" | "abilityInAirFinish";
  /** Golpe aéreo do combo (`airGrab` é a exibição do windup em `jump`). */
  type PlayerAirMeleeState = "airGrab" | "airKick";
  /** Ataque básico: windup → golpe. */
  type PlayerBasicAttackState =
    "preAttack" | "attack" | "crit" | "preKick" | "kick";
  /** Golpes de solo do combo do ematron. */
  type PlayerComboState = "punch" | "hook" | "lowKick" | "airGrab" | "airKick";
  /** Habilidade ativa de solo: windup (`preAbility*`) → execução (`ability`). */
  type PlayerAbilityState = "preAbility" | "preAbility2" | "ability";
  /** Genki Dama do ematron — o personagem sobe e fica flutuando. */
  type PlayerGenkiDamaState =
    "genkiDamaRising" | "preparingGenkiDama" | "throwGenkiDama";
  /** "I Am Atomic" do marshadow. */
  type PlayerAtomicState = "preparingAtomic" | "finalizatingAtomic";
  /** Expansão de Domínio do marshadow. */
  type PlayerDomainExpansionState = "preMugetsu" | "mugetsu" | "hakai";
  /**
   * Expansão de Domínio do natsuki (Muryōkūsho): a pose `rioiki.webp` segura o
   * personagem durante os 5s do domínio, que congela o mundo e drena 0,2% da
   * vida máxima dos inimigos a cada 50ms.
   */
  type PlayerNatsukiDomainState = "rioiki";
  /**
   * Laser da Forma Vastolord do marshadow em duas poses: `preLaser` (sprite
   * `preLaser.webp`) segura o personagem durante o intro/carga, e `laser`
   * (sprite `laser.webp`) é a pose do disparo enquanto o feixe está ativo.
   */
  type PlayerLaserState = "preLaser" | "laser";
  /** "Gran Rey Cero" do marshadow. */
  type PlayerGranReyCeroState = "granReyCero";
  /**
   * Bomba de Fumaça da laricell: preparo (`preThrow.webp`) e arremesso
   * (`throw.webp`), conduzidos por `useSmokeBomb`.
   */
  type PlayerSmokeBombState = "preThrowBomb" | "throwBomb";
  /**
   * Kamehameha do ematron: fase de carga (`chargingKamehameha` — sprite
   * `chargingKamehameha.webp`) e fase de disparo (`kamehameha` — sprite
   * `kamehameha.webp` + o efeito `kamehamehaEffect`, que dura 2s).
   */
  type PlayerKamehamehaState = "chargingKamehameha" | "kamehameha";
  /** Energia Dimensional do babidi: pose `upAttack` enquanto a bomba cai. */
  type PlayerBabidiPortalState = "babidiPortalAttack";
  /**
   * Esferas do natsuki (habilidades "blue"/"red") e a fusão delas na purple:
   * a sequência é conduzida pelo hook `useNatsukiSpheres`, não pelo
   * `animationFlow`. `purpleJunction` é o sprite `purple/junction.webp`, o
   * instante em que a blue e a red se fundem; o Setup (`one.webp` → `two.webp` →
   * `three.webp`) usa os três estados seguintes.
   */
  type PlayerSphereState =
    | "purpleJunction"
    | "sphereCast"
    | "sphereMove"
    | "sphereFire"
    | "blueSphereControl";
  /** Passiva "O Abençoado" (natsuki) — invencível enquanto sobe. */
  type PlayerHonoredState = "mostHonored";
  /** Locomoção com compromisso: dash e carga de ki. */
  type PlayerChargeState = "dash" | "charging" | "chargingKi";
  /** Defesa: bloqueio e a contra-ofensiva que sai dele. */
  type PlayerBlockState = "blocked" | "blockAttack";
  /** Reações que tiram o controle: atordoamento e contenção no chão. */
  type PlayerHitState = "stun" | "fallen";

  /** Magos: pose curta de lançar magia (usa o sprite de ataque). */
  type PlayerMageState = "castMagic";

  /**
   * Yvel: arremesso da arma (`throw.webp`) e cópia da arma do inimigo
   * (`copying.webp`).
   */
  type PlayerYvelWeaponState = "throwArm" | "copyArm";

  /**
   * Selos da Yra (`habilities/stamps/`): preparar, canalizar e a pose de cada
   * selo. Quem conduz a sequência é o `useYraSeals`.
   */
  type PlayerYraSealState =
    | "yraPreparing"
    | "yraCanalizating"
    | "yraConjuration"
    | "yraSpill"
    | "yraFocus"
    | "yraMix";

  /**
   * Habilidades do Samuel com a espada do Guts (`Guts/habilities/`). Quem
   * conduz a sequência é o `useGutsSkills`; `gutsVanish` é a arte do dash
   * escurecendo até sumir.
   */
  type PlayerGutsState =
    | "gutsSlashOne"
    | "gutsSlashTwo"
    | "gutsPreDash"
    | "gutsVanish"
    | "gutsDash"
    | "gutsPreThrust"
    | "gutsThrust"
    | "gutsOpeningDomain";
  /**
   * Habilidades do Samuel com o machado do Escanor e o martelo da Diane. Quem
   * conduz a sequência é o `useSamuelWeaponSkills`.
   */
  type PlayerSamuelWeaponState =
    | "escanorPreCut"
    | "escanorCut"
    | "dianePreSlam"
    | "dianeSlam"
    | "dianePreThrow"
    | "dianeThrow";

  /**
   * Domínio do Samuel com o machado do Escanor: invoca o sol e dá a sentença.
   * Quem conduz a sequência é o `useEscanorDomain`.
   */
  type PlayerEscanorState = "escanorInvokSun" | "escanorSentence";

  /**
   * Estados que seguram o personagem e travam novas ações: qualquer
   * `PlayerChargeState`, o O Abençoado, as habilidades de cast longas (Genki
   * Dama, o Laser da Forma Vastolord, o Gran Rey Cero, as esferas do natsuki),
   * a Expansão de Domínio do natsuki e o Kamehameha do ematron (fase de carga
   * e fase de disparo).
   */
  type PlayerActionLockState =
    | PlayerChargeState
    | PlayerHonoredState
    | PlayerGenkiDamaState
    | PlayerLaserState
    | PlayerGranReyCeroState
    | PlayerSmokeBombState
    | PlayerSphereState
    | PlayerNatsukiDomainState
    | PlayerKamehamehaState
    | PlayerBabidiPortalState
    | PlayerYvelWeaponState
    | PlayerMageState
    | PlayerYraSealState
    | PlayerGutsState
    | PlayerSamuelWeaponState
    | PlayerEscanorState;

  /** O jogador não age: trava de ação, defesa ou reação a dano. */
  type PlayerCantActState =
    | PlayerActionLockState
    | PlayerBlockState
    | PlayerHitState
    | PlayerAtomicState
    | PlayerDomainExpansionState;

  type PlayerCanActState =
    | PlayerIdleState
    | PlayerEmoteState
    | PlayerMoveState
    | PlayerCrouchState
    | PlayerAirState
    | PlayerAirAbilityState
    | PlayerAirMeleeState
    | PlayerBasicAttackState
    | PlayerComboState
    | PlayerAbilityState;

  type PlayerState = PlayerCanActState | PlayerCantActState;

  type PlayerMode = "explore" | "battle" | "select" | "ui" | "map" | "menu";

  type PlayerClass = "fracote" | "idiota" | "amostradinho" | null;

  type YvelWeapon = YvelWeaponDef;

  /**
   * Animação de exploração escolhida no menu "Animações". É estado de pose,
   * não `PlayerState`: o `PlayerState` é da batalha e tem `animationFlow`
   * exaustivo, enquanto a animação de exploração só troca o sprite parado e
   * some no primeiro passo.
   */
  type ExploreEmote = "sitting" | "waiting";

  type Player = {
    gridX: number;
    gridY: number;
    height: number;
    direction: Direction;
    character: CharacterId;
    x: number;
    y: number;
    velY: number;
    groundY: number;
    battleDirection: Direction;
    state: PlayerState;
    mode: PlayerMode;
    movementSpeed: number;
    hasPeru?: boolean;
    /**
     * Escolha do jogador de descer da montaria (#513). Fica separado de
     * `hasPeru` porque `hasPeru` é derivado (pet de montaria equipado E
     * montado): trocar de pet não pode apagar a preferência.
     */
    petDismounted?: boolean;
    moving?: boolean;
    /** Ausente = em pé. Qualquer tentativa de andar ou entrar em batalha limpa. */
    emote?: ExploreEmote;
    machineGamaControl?: boolean;
    /** Propulsores do Machine Gama ligados: flutua e ignora a gravidade. */
    machineGamaThrusters?: boolean;
    /** Magia de velocidade ativa: corre mais e pula três vezes seguidas. */
    swift?: boolean;
    /** Passo multiplicado pela forma do personagem (Super Saiyajin). */
    formSpeed?: number;
    grabbedUntil?: number;
    /**
     * Postura do combo básico genérico (índice em `BASIC_COMBO_STEPS`) do
     * último básico iniciado. Só existe para o sprite: o dano lê o ref do
     * `useBasicCombo`, que é atualizado no mesmo press.
     */
    basicComboStep?: number;
    bleedUntil: number;
    burnUntil: number;
    poisonUntil: number;
    paralyzedUntil: number;
    blindUntil: number;
    confusedUntil: number;
    frozenUntil: number;
    halfHealUntil: number;
    /**
     * Imunidade a status concedida por poção de resistência: timestamp até
     * quando cada status é ignorado por `applyPlayerStatus`. Fica fora de
     * `BATTLE_DEFAULT_STATE` de propósito — poção bebida na exploração precisa
     * continuar valendo quando a batalha começa e reseta o resto do player.
     */
    statusImmuneUntil?: Partial<Record<PlayerStatusDef, number>>;
    pullFromX: number;
    pullToX: number;
    pullStartTime: number;
    pullDuration: number;
    throwStartTime: number;
    throwFromX: number;
    throwToX: number;
  };

  type PlayerSpecialProjectile = {
    /** Id estável: a regra de tempo do O Mais Honrado isente a esfera por ele. */
    id: string;
    phase: "merge" | "move" | "fire";
    x: number;
    y: number;
    startX: number;
    startY: number;
    targetX: number;
    targetY: number;
    blueX: number;
    blueY: number;
    redX: number;
    redY: number;
    direction: Direction;
    /** A esfera do Natsuki é indestrutível: não sofre dano nem some ao colidir. */
    indestructible: boolean;
  };

  // ── Quest ───────────────────────────────────────────────
  // Fonte única: src/utils/types/player/quest.ts
  type QuestType = QuestTypeDef;
  type QuestRewardsType = QuestRewardsTypeDef;
  type QuestFrequency = QuestFrequencyDef;

  type Quest = QuestDef;

  type RewardProgress = {
    id: RewardId;
    label: string;
    current: number;
    requirement: number;
    reward: number;
    canClaim: boolean;
    charId?: CharacterId;
  };

  export type EquipmentSlot = EquipmentSlotDef;

  type EquipmentDropInfo = {
    id: EquipmentId;
    name: string;
    slot: EquipmentSlot;
    rank: EquipmentRank;
    enhance: number;
  };

  type ByRank = Record<EquipmentRank, number>;

  type ItemDropInfo = {
    id: ItemId;
    name: string;
    image?: string;
    qty: number;
  };

  /**
   * Baú/Chave que caiu na batalha. `image` é resolvido no sorteio (o registro
   * `ITEMS` já traz o sprite pronto via `chestPath`/`keyPath`) para o modal de
   * vitória só precisar desenhar — o mesmo caminho de `ItemDropInfo`.
   */
  type ChestKeyDropInfo = {
    id: ItemId;
    name: string;
    image?: string;
  };

  type RewardInfo = {
    coinReward: number;
    xpReward: number;
    /** Feito que rendeu XP extra, já somado em `xpReward`. */
    xpBonusLabel?: string;
    equipmentDrops: EquipmentDropInfo[];
    itemDrops: ItemDropInfo[];
    chestDrop: ChestKeyDropInfo | null;
    keyDrop: ChestKeyDropInfo | null;
  };

  type DamageType =
    | "player"
    | "npc"
    | "special"
    | "pet"
    | "summon"
    | "ally"
    | "projectile"
    | "blocked"
    | "parry"
    | "perfectParry"
    | "crit"
    | "charge"
    | "reflect"
    | "miss"
    | "blind"
    | "bleed"
    | "burn"
    | "poison"
    | "freeze"
    | "confuse"
    | "armor"
    | "heal";

  // ── Ground items (lootbags) ──────────────────────────────
  type GroundItem = {
    id: ItemId;
    qty: number;
    /** Timestamp quando o item foi dropado (para spoilage). */
    droppedAt?: number;
  };

  type GroundLoot = {
    locationId: string;
    x: number;
    y: number;
    items: GroundItem[];
  };

  type GroundItemsSaveData = Record<string, GroundLoot>;

  type BombTarget = {
    id: string;
    x: number;
    y: number;
    phase: "bomb" | "explosion";
  };

  /** Classes CSS customizadas que cada botão pode sobrescrever. */
  type CustomAbilityClasses = {
    button?: string;
    label?: string;
    abilityLabel?: string;
    cooldown?: string;
    cost?: string;
    value?: string;
    count?: string;
    full?: string;
    ready?: string;
    active?: string;
    depleted?: string;
    charges?: string;
    weaponName?: string;
    energyBar?: string;
    heal?: string;
    skillName?: string;
    wrap?: string;
    container?: string;
  };

  type TimeEffect = {
    /** Identidade do efeito — `applyTime` faz upsert por este id. */
    id: string;
    /** Classes de entidade atingidas. */
    kinds: TimeKind[];
    /** Ids de entidade isentos (o caster, ou o projétil dele). */
    exempt: string[];
    /** Timestamp de expiração. */
    until: number;
    /** Multiplicador de movimento (0 = congelado). */
    speed: number;
    /** Multiplicador do time de recarga de ataque. */
    cooldown: number;
  };

  type SummonedNpc = {
    id: string;
    npcType: NpcType;
    x: number;
    y: number;
    direction: NPCDirection;
    /** `debuff`: pose do grito de summon (`SUMMON_SHOUTS`, ex.: "VERB TO BE" da Netali). */
    state: "idle" | "walk" | "run" | "attack" | "debuff";
    hp: number;
    maxHp: number;
    isDying: boolean;
    /** Nível efetivo do summon (pet hungryKing usa o nível do personagem). */
    level?: number;
    /** Multiplicador de stats (pet hungryKing escala com as estrelas). */
    statMultiplier?: number;
    /**
     * Armadura nas duas colunas, resolvida no spawn a partir do `npcType`/`level`.
     * Fica no próprio summon (e não é derivado na hora do golpe) para que todo
     * caminho de dano leia a mesma defesa — inclusive o funil que era o único a
     * não reduzir, e os golpes de área que varrem summons.
     */
    armor: DamageArmor;
    /** Total de knockbacks sofridos; dispara `pushed.webp` (`usePushedPose`). */
    pushCount?: number;
    /**
     * Dano por tick do sangramento ativo neste summon. Fica no próprio summon
     * porque quem aplica (pet hungryDeath) escala o valor com as estrelas;
     * ausente = sangramento padrão.
     */
    bleedTickDamage?: number;
  };

  export type SoundId =
    | "win"
    | "defeat"
    | "run"
    | "cantMove"
    | "tryAgain"
    | "receivedItem"
    | "usedItem"
    | "deliciometroIsFull"
    | "questUpdated"
    | "levelUp"
    | "loading"
    | "moveMenu"
    | "selectMenu"
    | "chargeAttack"
    | "chargingAttack"
    | "closeMenu"
    | "swordDeflected"
    | "jhowsimarVemCa"
    | "statusLevelUp"
    | "getsugaTenshou"
    | "preAtomic"
    | "atomic"
    | "mugetsu"
    | "vastolordTransformation"
    | "ematronTeleport"
    | "chargingKi"
    | "throwGenkiDama"
    | "returningTime"
    | "honoredOne"
    | "writing"
    | "stupid"
    | "whooshWind"
    | "paperPreExplode"
    | "groundPaperPreExplode"
    | "chapterSuspense"
    | "laser"
    | "kamehameha"
    | "throwPaper"
    | "slap"
    | "shieldStack"
    | "ORA"
    | "hollowPurple"
    | "natsukiBlue"
    | "natsukiRed"
    | "natsukiRioiki"
    | "domainInitiate"
    | "natsukiOpenedDomain"
    | "reversalRed"
    | "babidiDefeat"
    | "openPortal"
    | "portalTeleport"
    | "shot"
    | "missile"
    | "domainBreak"
    | "blink"
    | "clap"
    | "carExplosion"
    | "srGuaxinimDefeat"
    | "prePalm"
    | "kokusen"
    | "nahIdWin"
    | "impact"
    | "slimitaJump"
    | "equip"
    | "unequip"
    | "unlockedTitle"
    | "petUnlocked"
    | "eating"
    | "drinkingPotion"
    | "jhowsimarJooj"
    | "gainXp"
    | "boom"
    | "explosion"
    | "bite"
    | "vandinhaPunch"
    | "breakDish"
    | "summon"
    | "hulk"
    | "goatJump"
    | "smash"
    | "projectileHit"
    | "readyFight"
    | "fatality"
    | "chestOpening"
    | "knifeAttack"
    | "knifeCut"
    | "chooseYourCharacter"
    | "hungryDeath"
    | "abilityAble"
    | "abilityDisabled";
}
