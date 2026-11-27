/// <reference types="vite/client" />

/** Client-exposed environment variables. All VITE_* values are public. See .env.example. */
interface ImportMetaEnv {
  /** Injectable demo date, ISO `YYYY-MM-DD` (assessment p.2). Optional; defaults in code. */
  readonly VITE_DEMO_DATE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
