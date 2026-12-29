'use client';

import { Flex } from 'antd';

import { useRelatedResources, useResource } from '@/api/queries';
import RelatedResourcesEntry from '@/components/RelatedResourcesEntry/RelatedResourcesEntry';
import ResourceDetails from '@/components/ResourceDetails/ResourceDetails';
import type { Film } from '@/types/api/film';
import type { Person } from '@/types/api/person';
import type { Vehicle } from '@/types/api/vehicle';

const VehicleDetail = ({ id }: { id: string }) => {
  const { data, isPending, isError } = useResource<Vehicle>('vehicles', id);

  const films = useRelatedResources<Film>('films', data?.films);
  const pilots = useRelatedResources<Person>('people', data?.pilots);

  return (
    <ResourceDetails
      title={data?.name}
      data={data}
      isPending={isPending}
      isError={isError}
      backLink={{ href: '/vehicles', label: 'Vehicles' }}
      image={{ resource: 'vehicles', id }}
    >
      <Flex wrap="wrap" gap="large">
        <RelatedResourcesEntry queries={films} label="Films" resource="films" titleProp="title" />
        <RelatedResourcesEntry queries={pilots} label="Pilots" resource="people" titleProp="name" />
      </Flex>
    </ResourceDetails>
  );
};

export default VehicleDetail;
