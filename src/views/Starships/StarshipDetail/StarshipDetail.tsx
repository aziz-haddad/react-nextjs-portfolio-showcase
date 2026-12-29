'use client';

import { Flex } from 'antd';

import { useRelatedResources, useResource } from '@/api/queries';
import RelatedResourcesEntry from '@/components/RelatedResourcesEntry/RelatedResourcesEntry';
import ResourceDetails from '@/components/ResourceDetails/ResourceDetails';
import type { Film } from '@/types/api/film';
import type { Person } from '@/types/api/person';
import type { Starship } from '@/types/api/starship';

const StarshipDetail = ({ id }: { id: string }) => {
  const { data, isPending, isError } = useResource<Starship>('starships', id);

  const films = useRelatedResources<Film>('films', data?.films);
  const pilots = useRelatedResources<Person>('people', data?.pilots);

  return (
    <ResourceDetails
      title={data?.name}
      data={data}
      isPending={isPending}
      isError={isError}
      backLink={{ href: '/starships', label: 'Starships' }}
      image={{ resource: 'starships', id }}
    >
      <Flex wrap="wrap" gap="large">
        <RelatedResourcesEntry queries={films} label="Films" resource="films" titleProp="title" />
        <RelatedResourcesEntry queries={pilots} label="Pilots" resource="people" titleProp="name" />
      </Flex>
    </ResourceDetails>
  );
};

export default StarshipDetail;
