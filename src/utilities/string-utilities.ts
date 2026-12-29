import dayjs from 'dayjs';

import type { ResourceType } from '@/types/resource-type';

/** Extracts the trailing ID from a SWAPI URL, e.g. `https://swapi.dev/api/films/1/` → `1`. */
export const getIdFromUrl = (url: string | undefined | null) =>
  url ? url.split('/').filter(Boolean).pop() : undefined;

/** Maps a SWAPI URL to the app route for that resource, e.g. `/films/1`. */
export const getResourcePath = (resource: ResourceType, url: string) =>
  `/${resource}/${getIdFromUrl(url)}`;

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
