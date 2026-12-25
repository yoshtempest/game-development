export const SFX_KEY = "game_sfx_volume";
export const BGM_KEY = "game_bgm_volume";
export const TOKEN_KEY = "jomasio_token";
export const FLAGS_KEY = "flags";
export const CHARACTER_PROGRESS_KEY = "characters_progress";
export const TITLES_KEY = "titles_data";
export const INVENTORY_KEY = "jomasio_inventory";
export const QUESTS_KEY = "jomasio_quests";
export const DIALOGUE_SPEED_KEY = "dialogue_speed";
export const COINS_KEY = "coins";
export const HYPER_COINS_KEY = "hyperCoins";
export const CHARACTER_KEY = "character";
export const PLAYER_CLASS_KEY = "player_class";
export const LIBRARY_RETURN_KEY = "library_return_position";
export const CAFETERIA_RETURN_KEY = "cafeteria_return_position";
export const DAILY_QUEST_DATE_KEY = "dailyQuestDate";
export const WEEKLY_QUEST_DATE_KEY = "weeklyQuestDate";
export const SHOW_QUEST_INDICATOR_KEY = "showQuestIndicator";
export const BESTIARY_KEY = "bestiary";
export const DAILY_CHEST_KEY = "daily_chest_last_open";
export const REWARDS_KEY = "rewards";
export const CLASS_KILLS_KEY = "npc_class_kills";
export const DEATHS_KEY = "deaths";
export const STREAK_KEY = "streak_stats";
export const BLOCKS_KEY = "blocks";
export const BATTLE_STATS_KEY = "battle_stats";
export const DAILY_REWARD_KEY = "daily_reward_last_claim";
export const MONTHLY_PASS_KEY = "monthly_pass";
export const PET_PROGRESS_KEY = "pet_progress";
export const PET_AFFINITY_KEY = "pet_affinity";
export const PROFESSION_PROGRESS_KEY = "profession_progress";
export const TOMBSTONES_KEY = "tombstones";
export const JESO_FOOD_KEY = "jeso_food_last_delivery";
export const CHAR_UNLOCK_DATES_KEY = "char_unlock_dates";
export const DIFFICULTY_KEY = "difficulty";
export const VISITED_LOCATIONS_KEY = "visitedLocations";
/** Lugares da Portal Gun: lugar → última rota dele. */
export const VISITED_PLACES_KEY = "visited_places";
export const SCENE_MEMORIES_KEY = "scene_memories_seen";
/** Diálogos de NPC já ouvidos (ícone "!" vira "?"). */
export const HEARD_DIALOGUES_KEY = "heard_npc_dialogues";
export const SHOW_COMBO_ACTION_KEY = "showComboAction";
export const SHOW_HIGHLIGHT_KEY = "showHighlight";
export const SHOW_ABILITY_INTRO_KEY = "showAbilityIntro";
/** Modo desempenho da batalha. É do aparelho, não do slot. */
export const PERFORMANCE_MODE_KEY = "performance_mode";
/** Medidor de FPS da batalha. É do aparelho, não do slot. */
export const PERFORMANCE_METER_KEY = "performance_meter";
/** Sem tremor, clarões e ambiente animado. É do aparelho, não do slot. */
export const KEY_BINDINGS_KEY = "key_bindings";
export const FONT_SCALE_KEY = "font_scale";
export const HIGH_CONTRAST_KEY = "high_contrast";
export const REDUCED_EFFECTS_KEY = "reduced_effects";
/** Dica de controles da primeira exploração já vista. É do aparelho. */
export const CONTROLS_HINT_KEY = "controls_hint";
/** Avisos do NPC já explicados na batalha, separados por vírgula. É do aparelho. */
export const NPC_MOVE_HINTS_KEY = "npc_move_hints";
export const SHARED_XP_KEY = "sharedXp";
/** Idioma escolhido no menu de config. Global ao aparelho, não por slot. */
export const LANGUAGE_KEY = "game_language";
/**
 * Nível de zoom do minimapa (Mapa Escolar). É preferência de leitura da tela,
 * não progresso: por isso vive fora do slot e sobrevive a trocar de save.
 */
export const MINIMAP_ZOOM_KEY = "minimap_zoom";
export const REDEEMED_CARDS_KEY = "redeemed_cards";
export const GROUND_ITEMS_KEY = "ground_items";
export const FOOTBALLCOURT_DOGS_KEY = "footballcourt_dog_spots";
/** Sala online da aba (sessionStorage): sobrevive a reload, não a outra aba. */
export const ONLINE_ROOM_SESSION_KEY = "jomasio_online_room_id";
/**
 * Lugar na sala do gameroom (código, `player_id`, `resume_token`, slot) na
 * aba (sessionStorage), para o `resume` depois de um reload.
 */
export const ONLINE_SEAT_SESSION_KEY = "jomasio_gameroom_seat";
/** Parceiro de guilda da aba (sessionStorage), par do `ONLINE_ROOM_SESSION_KEY`. */
export const ONLINE_GUILD_SESSION_KEY = "jomasio_online_guild_id";
/** Encontros e episódios já ouvidos do Rick Prime (issue #442). */
export const RICK_PRIME_PODCAST_KEY = "rick_prime_podcast";
export const MERCANTILE_KEY = "mercantile_state";
/**
 * Opt-in de notificações locais do PWA. Global (fora do slot): é preferência do
 * aparelho, não do save — a permissão do navegador também é por origem.
 */
export const NOTIFICATIONS_ENABLED_KEY = "jomasio_notifications_enabled";
/** Último instante (epoch ms) em que o jogo esteve visível; base do lembrete. */
export const LAST_PLAYED_KEY = "jomasio_last_played_at";
/** Último lembrete disparado (epoch ms), para não repetir a cada checagem. */
export const LAST_REMINDER_KEY = "jomasio_last_reminder_at";
export const MAHORAGA_EVENT_KEY = "mahoraga_event_last_fought_day";
/** Dia (`AAAA-MM-DD`) da última leitura do Almanax (issue #79). */
export const ALMANAX_KEY = "almanax_last_read_day";
export const MAHORAGA_NOTIFIED_KEY = "mahoraga_event_notified_today";

/** Posição dos controles touch na tela (global, fora do slot). */
export const TOUCH_CONTROLS_LAYOUT_KEY = "touch_controls_layout";
/** Tamanho, opacidade e opções dos controles touch (global, fora do slot). */
export const TOUCH_CONTROLS_SETTINGS_KEY = "touch_controls_settings";
/** Direcional escolhido: joystick ou setas (global, fora do slot). */
export const MOVEMENT_CONTROL_MODE_KEY = "movement_control_mode";

/**
 * Encaixes de arma do Yvel ajustados no editor do Admin. Global ao aparelho:
 * é ferramenta de desenvolvimento, não progresso do save.
 */
export const YVEL_PLACEMENT_OVERRIDES_KEY = "yvel_weapon_placement_overrides";

/** Monstros cuja alma o mago capturou (Necromancia), por slot. */
export const CAPTURED_SOULS_KEY = "captured_souls";
