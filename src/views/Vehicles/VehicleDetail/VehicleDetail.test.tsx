import { renderWithProviders, screen } from '@/test/test-utils';

import VehicleDetail from './VehicleDetail';

describe('VehicleDetail', () => {
  it('renders the vehicle with its pilots', async () => {
    renderWithProviders(<VehicleDetail id="6" />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Snowspeeder' })
    ).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: 'Luke Skywalker' })).toHaveAttribute(
      'href',
      '/people/1'
    );
  });

  it('renders a dash when there are no pilots', async () => {
    renderWithProviders(<VehicleDetail id="4" />);

    expect(await screen.findByRole('heading', { name: 'Sand Crawler' })).toBeInTheDocument();
    expect(screen.getByText('Pilots').parentElement).toHaveTextContent('Pilots-');
  });

  it('links back to the vehicles list', async () => {
    renderWithProviders(<VehicleDetail id="6" />);

    expect(await screen.findByRole('link', { name: 'Vehicles' })).toHaveAttribute(
      'href',
      '/vehicles'
    );
  });
});
