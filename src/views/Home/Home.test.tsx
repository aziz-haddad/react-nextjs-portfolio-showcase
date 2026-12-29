import { renderWithProviders, screen } from '@/test/test-utils';

import Home from './Home';

describe('Home', () => {
  it('renders the welcome heading', () => {
    renderWithProviders(<Home />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Welcome to the Star Wars database' })
    ).toBeInTheDocument();
  });

  it.each([
    ['Films', '/films'],
    ['People', '/people'],
    ['Planets', '/planets'],
    ['Starships', '/starships'],
    ['Species', '/species'],
    ['Vehicles', '/vehicles'],
  ])('links the %s tile to %s', (name, href) => {
    renderWithProviders(<Home />);

    expect(screen.getByRole('link', { name })).toHaveAttribute('href', href);
  });
});
