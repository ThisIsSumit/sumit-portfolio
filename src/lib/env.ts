/**
 * Reads a VITE_* variable, tolerating values that were pasted
 * into CI secrets with surrounding quotes.
 */
export function getEnv(key: keyof ImportMetaEnv & `VITE_${string}`): string {
  const raw = import.meta.env[key];
  return typeof raw === 'string' ? raw.trim().replace(/^['"]+|['"]+$/g, '') : '';
}
