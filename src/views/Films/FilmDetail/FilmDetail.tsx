'use client';

import { Flex } from 'antd';

import { useRelatedResources, useResource } from '@/api/queries';
import RelatedResourcesEntry from '@/components/RelatedResourcesEntry/RelatedResourcesEntry';
import ResourceDetails from '@/components/ResourceDetails/ResourceDetails';
import type { Film } from '@/types/api/film';
import type { Person } from '@/types/api/person';
import type { Planet } from '@/types/api/planet';
import type { Species } from '@/types/api/species';
import type { Starship } from '@/types/api/starship';
import type { Vehicle } from '@/types/api/vehicle';

const FilmDetail = ({ id }: { id: string }) => {
  const { data: film, isPending, isError } = useResource<Film>('films', id);

  const planets = useRelatedResources<Planet>('planets', film?.planets);
  const characters = useRelatedResources<Person>('people', film?.characters);
  const starships = useRelatedResources<Starship>('starships', film?.starships);
  const vehicles = useRelatedResources<Vehicle>('vehicles', film?.vehicles);
  const species = useRelatedResources<Species>('species', film?.species);

  return (
    <ResourceDetails
      title={film?.title}
      data={film}
      isPending={isPending}
      isError={isError}
      backLink={{ href: '/films', label: 'Films' }}
      image={{ resource: 'films', id }}
      hiddenProps={['title', 'opening_crawl']}
    >
      <Flex wrap="wrap" gap="large">
        <RelatedResourcesEntry
          queries={planets}
          label="Planets"
          resource="planets"
          titleProp="name"
        />
        <RelatedResourcesEntry
          queries={characters}
          label="Characters"
          resource="people"
          titleProp="name"
        />
        <RelatedResourcesEntry
          queries={starships}
          label="Starships"
          resource="starships"
          titleProp="name"
        />
        <RelatedResourcesEntry
          queries={vehicles}
          label="Vehicles"
          resource="vehicles"
          titleProp="name"
        />
        <RelatedResourcesEntry
          queries={species}
          label="Species"
          resource="species"
          titleProp="name"
        />
      </Flex>
    </ResourceDetails>
  );
};

export default FilmDetail;
