/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base HTTP do tempest-gameroom; vazio usa o de produção. */
  readonly VITE_GAMEROOM_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
