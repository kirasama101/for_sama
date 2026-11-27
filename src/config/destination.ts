/**
 * Central configuration for the 22nd birthday destination and gateway domain.
 *
 * By default, the gateway connects directly to the redesigned 22nd birthday
 * experience served at `/22` inside this independent `for-sama` deployment.
 *
 * To point the gateway to a separate domain or custom path instead, either:
 * 1. Set `VITE_BIRTHDAY_DESTINATION_URL` in your Vercel project environment
 *    variables (or local `.env`), OR
 * 2. Update `DEFAULT_DESTINATION_URL` directly below.
 */
export const DEFAULT_DESTINATION_URL = '/22';

/**
 * Default public domain for this `for-sama` deployment (configurable when
 * connecting a custom domain on Vercel via `VITE_GATEWAY_SITE_URL`).
 */
export const DEFAULT_GATEWAY_SITE_URL = 'https://for-sama.vercel.app';

function readConfiguredDestination(raw: string | undefined, fallback: string): string {
  const trimmed = raw?.trim();
  if (!trimmed) return fallback;

  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return normalizeRoutePath(trimmed);
  }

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

function readConfiguredSiteUrl(raw: string | undefined, fallback: string): string {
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

export function normalizeRoutePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  const cleaned = pathname.replace(/\/+$/, '');
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

export function isInternalRoute(url: string): boolean {
  return url.startsWith('/') && !url.startsWith('//');
}

export const BIRTHDAY_DESTINATION_URL = readConfiguredDestination(
  import.meta.env.VITE_BIRTHDAY_DESTINATION_URL,
  DEFAULT_DESTINATION_URL,
);

export const GATEWAY_SITE_URL = readConfiguredSiteUrl(
  import.meta.env.VITE_GATEWAY_SITE_URL,
  DEFAULT_GATEWAY_SITE_URL,
);
