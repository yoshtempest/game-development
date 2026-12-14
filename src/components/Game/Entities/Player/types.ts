export type Props = {
  character: CharacterId;
  direction: Direction;
  gridX: number;
  gridY: number;
  height?: number;
  TILE_SIZE: number;
  PLAYER_SIZE: number;
  hasPeru?: boolean;
  moving?: boolean;
  /**
   * Sobrescreve o z-index calculado. Usado no modo montado, onde o jogador e
   * a montaria dividem o mesmo tile e a ordem depende da direção.
   */
  zIndex?: number;
  /**
   * Nick de outro jogador online. Presente = avatar remoto: mostra o nick e
   * esconde o que vem dos contexts do jogador local (partículas de level-up e
   * selo de profissão), que apareciam sobre o avatar do outro.
   */
  remoteName?: string;
  /** Nick remoto pertence a um amigo (destacado em verde). */
  remoteFriend?: boolean;
  /**
   * Pose de exploração. Sprite esperado em
   * `player/<personagem>/movement/<emote>.webp`; enquanto o arquivo não existir
   * o `onError` cai no sprite parado, então a mecânica funciona sem o asset.
   */
  emote?: ExploreEmote;
};