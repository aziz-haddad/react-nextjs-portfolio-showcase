import { renderWithProviders, screen } from '@/test/test-utils';

import StarshipDetail from './StarshipDetail';

describe('StarshipDetail', () => {
  beforeEach(() => {
    renderWithProviders(<StarshipDetail id="12" />);
  });

  it('renders the starship name', async () => {
    expect(await screen.findByRole('heading', { level: 1, name: 'X-wing' })).toBeInTheDocument();
  });

  it('links pilots and films', async () => {
    expect(await screen.findByRole('link', { name: 'Luke Skywalker' })).toHaveAttribute(
      'href',
      '/people/1'
    );
    expect(await screen.findByText('Pilots')).toBeInTheDocument();
    expect(await screen.findByText('Films')).toBeInTheDocument();
  });

  it('links back to the starships list', async () => {
    expect(await screen.findByRole('link', { name: 'Starships' })).toHaveAttribute(
      'href',
      '/starships'
    );
  });
});
