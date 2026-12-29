'use client';

import { Flex } from 'antd';

import { useRelatedResources, useResource } from '@/api/queries';
import RelatedResourcesEntry from '@/components/RelatedResourcesEntry/RelatedResourcesEntry';
import ResourceDetails from '@/components/ResourceDetails/ResourceDetails';
import type { Film } from '@/types/api/film';
import type { Person } from '@/types/api/person';
import type { Planet } from '@/types/api/planet';

const PlanetDetail = ({ id }: { id: string }) => {
  const { data, isPending, isError } = useResource<Planet>('planets', id);

  const films = useRelatedResources<Film>('films', data?.films);
  const residents = useRelatedResources<Person>('people', data?.residents);

  return (
    <ResourceDetails
      title={data?.name}
      data={data}
      isPending={isPending}
      isError={isError}
      backLink={{ href: '/planets', label: 'Planets' }}
      image={{ resource: 'planets', id }}
    >
      <Flex wrap="wrap" gap="large">
        <RelatedResourcesEntry queries={films} label="Films" resource="films" titleProp="title" />
        <RelatedResourcesEntry
          queries={residents}
          label="Residents"
          resource="people"
          titleProp="name"
        />
      </Flex>
    </ResourceDetails>
  );
};

export default PlanetDetail;
