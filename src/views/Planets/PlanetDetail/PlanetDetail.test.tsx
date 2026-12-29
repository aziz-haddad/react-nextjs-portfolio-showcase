import { renderWithProviders, screen } from '@/test/test-utils';

import PlanetDetail from './PlanetDetail';

describe('PlanetDetail', () => {
  it('renders the planet with residents and films', async () => {
    renderWithProviders(<PlanetDetail id="1" />);

    expect(await screen.findByRole('heading', { level: 1, name: 'Tatooine' })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: 'Luke Skywalker' })).toHaveAttribute(
      'href',
      '/people/1'
    );
    expect(await screen.findByRole('link', { name: 'A New Hope' })).toHaveAttribute(
      'href',
      '/films/1'
    );
    expect(screen.getByRole('link', { name: 'The Empire Strikes Back' })).toHaveAttribute(
      'href',
      '/films/2'
    );
  });

  it('renders a dash when a planet has no residents', async () => {
    renderWithProviders(<PlanetDetail id="2" />);

    expect(await screen.findByRole('heading', { name: 'Hoth' })).toBeInTheDocument();
    const residents = screen.getByText('Residents').parentElement;
    expect(residents).toHaveTextContent('Residents-');
  });
});
