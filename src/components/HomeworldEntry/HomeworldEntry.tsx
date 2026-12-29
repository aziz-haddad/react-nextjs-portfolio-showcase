'use client';

import Link from 'next/link';

import { useResource } from '@/api/queries';
import DataEntry from '@/components/DataEntry/DataEntry';
import type { Planet } from '@/types/api/planet';
import { getIdFromUrl, getResourcePath } from '@/utilities/string-utilities';

/** Resolves a `homeworld` URL into a link to the planet. */
const HomeworldEntry = ({ url }: { url?: string | null }) => {
  const { data: planet } = useResource<Planet>('planets', getIdFromUrl(url));

  return (
    <DataEntry
      label="Home world"
      value={planet && <Link href={getResourcePath('planets', planet.url)}>{planet.name}</Link>}
    />
  );
};

export default HomeworldEntry;
