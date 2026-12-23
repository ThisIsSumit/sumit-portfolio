/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_EMAIL_ADDRESS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
