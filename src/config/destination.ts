/**
 * Destination URL for the 22nd birthday website.
 *
 * Update this single constant when the new site URL is ready,
 * or override it at build/deploy time with VITE_BIRTHDAY_SURPRISE_URL.
 */
const envUrl = import.meta.env.VITE_BIRTHDAY_SURPRISE_URL?.trim();

export const BIRTHDAY_SURPRISE_URL =
  envUrl && envUrl.length > 0 ? envUrl : 'https://level22sama.vercel.app';
