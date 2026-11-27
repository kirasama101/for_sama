/**
 * Central configuration for the 22nd birthday destination and gateway domain.
 *
 * To update the destination later, either:
 * 1. Set `VITE_BIRTHDAY_DESTINATION_URL` in your Vercel project environment
 *    variables (or local `.env`), OR
 * 2. Update `DEFAULT_DESTINATION_URL` directly below.
 */
export const DEFAULT_DESTINATION_URL = 'https://sama-22.vercel.app';

/**
 * Default public domain for this gateway deployment (configurable when
 * connecting a custom domain on Vercel via `VITE_GATEWAY_SITE_URL`).
 */
export const DEFAULT_GATEWAY_SITE_URL = 'https://for-sama.vercel.app';

function readConfiguredUrl(raw: string | undefined, fallback: string): string {
  const trimmed = raw?.trim();
  if (!trimmed) return fallback;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // Fall back safely if an invalid URL string is supplied in env.
  }

  return fallback;
}

export const BIRTHDAY_DESTINATION_URL = readConfiguredUrl(
  import.meta.env.VITE_BIRTHDAY_DESTINATION_URL,
  DEFAULT_DESTINATION_URL,
);

export const GATEWAY_SITE_URL = readConfiguredUrl(
  import.meta.env.VITE_GATEWAY_SITE_URL,
  DEFAULT_GATEWAY_SITE_URL,
);
