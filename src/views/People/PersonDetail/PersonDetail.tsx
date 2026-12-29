'use client';

import { Flex } from 'antd';

import { useRelatedResources, useResource } from '@/api/queries';
import HomeworldEntry from '@/components/HomeworldEntry/HomeworldEntry';
import RelatedResourcesEntry from '@/components/RelatedResourcesEntry/RelatedResourcesEntry';
import ResourceDetails from '@/components/ResourceDetails/ResourceDetails';
import type { Film } from '@/types/api/film';
import type { Person } from '@/types/api/person';
import type { Species } from '@/types/api/species';
import type { Starship } from '@/types/api/starship';
import type { Vehicle } from '@/types/api/vehicle';

const PersonDetail = ({ id }: { id: string }) => {
  const { data: person, isPending, isError } = useResource<Person>('people', id);

  const films = useRelatedResources<Film>('films', person?.films);
  const vehicles = useRelatedResources<Vehicle>('vehicles', person?.vehicles);
  const starships = useRelatedResources<Starship>('starships', person?.starships);
  const species = useRelatedResources<Species>('species', person?.species);

  return (
    <ResourceDetails
      title={person?.name}
      data={person}
      isPending={isPending}
      isError={isError}
      backLink={{ href: '/people', label: 'People' }}
      image={{ resource: 'people', id }}
      hiddenProps={['homeworld']}
    >
      <HomeworldEntry url={person?.homeworld} />
      <Flex wrap="wrap" gap="large">
        <RelatedResourcesEntry queries={films} label="Films" resource="films" titleProp="title" />
        <RelatedResourcesEntry
          queries={vehicles}
          label="Vehicles"
          resource="vehicles"
          titleProp="name"
        />
        <RelatedResourcesEntry
          queries={starships}
          label="Starships"
          resource="starships"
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

export default PersonDetail;
