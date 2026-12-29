import dayjs from 'dayjs';

import type { ResourceType } from '@/types/resource-type';

/** Extracts the trailing ID from a SWAPI URL, e.g. `https://swapi.dev/api/films/1/` → `1`. */
export const getIdFromUrl = (url: string | undefined | null) =>
  url ? url.split('/').filter(Boolean).pop() : undefined;

/** Maps a SWAPI URL to the app route for that resource, e.g. `/films/1`. */
export const getResourcePath = (resource: ResourceType, url: string) =>
  `/${resource}/${getIdFromUrl(url)}`;

/**
 * SWAPI has no images; this community mirror (sourced from Wookieepedia) names them by SWAPI ID.
 * Keep the host in sync with `images.remotePatterns` in `next.config.ts`.
 */
export const IMAGE_BASE_URL =
  'https://raw.githubusercontent.com/breatheco-de/swapi-images/master/public/images';

/** Picture of a resource, e.g. `…/images/people/1.jpg`. Some IDs have no image (404). */
export const getResourceImageUrl = (resource: ResourceType, id: string) =>
  `${IMAGE_BASE_URL}/${resource}/${id}.jpg`;

/** Formats a date as `DD.MM.YYYY`; empty or invalid input renders as `-`. */
export const formatDate = (value: string): string => {
  const date = dayjs(value);
  return value && date.isValid() ? date.format('DD.MM.YYYY') : '-';
};

/** Transforms a data key to a human-readable label, e.g. `release_date` → `Release date`. */
export const transformKeyToLabel = (str: string) => {
  const withSpaces = str.replace(/_/g, ' ');
  return withSpaces.charAt(0).toUpperCase() + withSpaces.slice(1);
};
