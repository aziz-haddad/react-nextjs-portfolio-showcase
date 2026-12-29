'use client';

import { Flex } from 'antd';

import { useRelatedResources, useResource } from '@/api/queries';
import HomeworldEntry from '@/components/HomeworldEntry/HomeworldEntry';
import RelatedResourcesEntry from '@/components/RelatedResourcesEntry/RelatedResourcesEntry';
import ResourceDetails from '@/components/ResourceDetails/ResourceDetails';
import type { Film } from '@/types/api/film';
import type { Person } from '@/types/api/person';
import type { Species } from '@/types/api/species';

const SpeciesDetail = ({ id }: { id: string }) => {
  const { data: species, isPending, isError } = useResource<Species>('species', id);

  const films = useRelatedResources<Film>('films', species?.films);
  const people = useRelatedResources<Person>('people', species?.people);

  return (
    <ResourceDetails
      title={species?.name}
      data={species}
      isPending={isPending}
      isError={isError}
      backLink={{ href: '/species', label: 'Species' }}
      image={{ resource: 'species', id }}
      hiddenProps={['homeworld']}
    >
      <HomeworldEntry url={species?.homeworld} />
      <Flex wrap="wrap" gap="large">
        <RelatedResourcesEntry queries={films} label="Films" resource="films" titleProp="title" />
        <RelatedResourcesEntry queries={people} label="People" resource="people" titleProp="name" />
      </Flex>
    </ResourceDetails>
  );
};

export default SpeciesDetail;
