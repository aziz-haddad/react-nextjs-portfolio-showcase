import { renderWithProviders, screen } from '@/test/test-utils';

import SpeciesDetail from './SpeciesDetail';

describe('SpeciesDetail', () => {
  it('renders the species with homeworld, people and films', async () => {
    renderWithProviders(<SpeciesDetail id="1" />);

    expect(await screen.findByRole('heading', { level: 1, name: 'Human' })).toBeInTheDocument();
    expect(screen.getByText('Galactic Basic')).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: 'Tatooine' })).toHaveAttribute(
      'href',
      '/planets/1'
    );
    expect(await screen.findByRole('link', { name: 'Luke Skywalker' })).toHaveAttribute(
      'href',
      '/people/1'
    );
    expect(await screen.findByRole('link', { name: 'A New Hope' })).toHaveAttribute(
      'href',
      '/films/1'
    );
  });

  it('links the breadcrumb back to the species list', async () => {
    renderWithProviders(<SpeciesDetail id="1" />);

    expect(await screen.findByRole('link', { name: 'Species' })).toHaveAttribute(
      'href',
      '/species'
    );
  });

  it('renders a dash when the species has no homeworld', async () => {
    renderWithProviders(<SpeciesDetail id="2" />);

    expect(await screen.findByRole('heading', { name: 'Droid' })).toBeInTheDocument();
    expect(screen.getByText('Home world').parentElement).toHaveTextContent('Home world-');
  });
});
