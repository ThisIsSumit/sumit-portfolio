/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_EMAIL_ADDRESS?: string;
  /** Plausible site domain for /hire click tracking, e.g. "thisissumit.github.io". */
  readonly VITE_PLAUSIBLE_DOMAIN?: string;
  /** GA4 measurement ID for /hire click tracking, e.g. "G-XXXXXXXXXX". */
  readonly VITE_GA4_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
