import type { UseQueryResult } from '@tanstack/react-query';

import { renderWithProviders, screen } from '@/test/test-utils';

import RelatedResourcesEntry from './RelatedResourcesEntry';

type Item = { name: string; url: string };

const query = (partial: Partial<UseQueryResult<Item>>) =>
  ({ isPending: false, data: undefined, ...partial }) as UseQueryResult<Item>;

describe('RelatedResourcesEntry', () => {
  it('renders a link per resolved query', () => {
    renderWithProviders(
      <RelatedResourcesEntry<Item>
        label="Pilots"
        resource="people"
        titleProp="name"
        queries={[
          query({ data: { name: 'Luke Skywalker', url: 'https://swapi.dev/api/people/1/' } }),
          query({ data: { name: 'Darth Vader', url: 'https://swapi.dev/api/people/2/' } }),
        ]}
      />
    );

    expect(screen.getByText('Pilots')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Luke Skywalker' })).toHaveAttribute(
      'href',
      '/people/1'
    );
    expect(screen.getByRole('link', { name: 'Darth Vader' })).toHaveAttribute('href', '/people/2');
  });

  it('shows a spinner while any query is pending', () => {
    renderWithProviders(
      <RelatedResourcesEntry<Item>
        label="Pilots"
        resource="people"
        titleProp="name"
        queries={[query({ isPending: true })]}
      />
    );

    expect(screen.getByLabelText('Loading pilots')).toBeInTheDocument();
  });

  it('renders a dash when nothing resolved', () => {
    renderWithProviders(
      <RelatedResourcesEntry<Item> label="Pilots" resource="people" titleProp="name" queries={[]} />
    );

    expect(screen.getByText('-')).toBeInTheDocument();
  });

  it('skips failed queries but keeps successful ones', () => {
    renderWithProviders(
      <RelatedResourcesEntry<Item>
        label="Pilots"
        resource="people"
        titleProp="name"
        queries={[
          query({ isError: true }),
          query({ data: { name: 'Luke Skywalker', url: 'https://swapi.dev/api/people/1/' } }),
        ]}
      />
    );

    expect(screen.getAllByRole('link')).toHaveLength(1);
  });
});
