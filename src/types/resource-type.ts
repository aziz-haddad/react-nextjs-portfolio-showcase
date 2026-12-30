export const RESOURCE_TYPES = [
  'films',
  'planets',
  'species',
  'vehicles',
  'starships',
  'people',
] as const;

export type ResourceType = (typeof RESOURCE_TYPES)[number];

export const isResourceType = (value: string): value is ResourceType =>
  (RESOURCE_TYPES as readonly string[]).includes(value);
