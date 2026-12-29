import { renderWithProviders, screen } from '@/test/test-utils';

import PersonDetail from './PersonDetail';

describe('PersonDetail', () => {
  beforeEach(() => {
    renderWithProviders(<PersonDetail id="1" />);
  });

  it('renders the name', async () => {
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Luke Skywalker' })
    ).toBeInTheDocument();
  });

  it('renders the character picture', async () => {
    expect(await screen.findByRole('img', { name: 'Luke Skywalker' })).toBeInTheDocument();
  });

  it('renders numeric fields as-is (not as dates)', async () => {
    expect(await screen.findByText('172')).toBeInTheDocument();
    expect(screen.getByText('19BBY')).toBeInTheDocument();
  });

  it('links the homeworld instead of rendering the raw URL', async () => {
    expect(await screen.findByRole('link', { name: 'Tatooine' })).toHaveAttribute(
      'href',
      '/planets/1'
    );
    expect(screen.queryByText('https://swapi.dev/api/planets/1/')).not.toBeInTheDocument();
  });

  it.each([
    ['A New Hope', '/films/1'],
    ['Snowspeeder', '/vehicles/6'],
    ['X-wing', '/starships/12'],
    ['Human', '/species/1'],
  ])('links related resource %s to %s', async (name, href) => {
    expect(await screen.findByRole('link', { name })).toHaveAttribute('href', href);
  });

  it('links back to the people list', async () => {
    expect(await screen.findByRole('link', { name: 'People' })).toHaveAttribute('href', '/people');
  });
});
