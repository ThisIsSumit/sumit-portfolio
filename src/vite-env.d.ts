/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FORMSPREE_ENDPOINT?: string;
  readonly VITE_FORMSPREE_URL?: string;
  readonly VITE_EMAIL_ADDRESS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
