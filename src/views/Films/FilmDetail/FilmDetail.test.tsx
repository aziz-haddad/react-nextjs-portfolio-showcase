import { HttpResponse, http } from 'msw';

import { server } from '@/mocks/server';
import { renderWithProviders, screen, waitFor } from '@/test/test-utils';

import FilmDetail from './FilmDetail';

describe('FilmDetail', () => {
  beforeEach(() => {
    renderWithProviders(<FilmDetail id="1" />);
  });

  it('renders the title as the page heading', async () => {
    expect(
      await screen.findByRole('heading', { level: 1, name: 'A New Hope' })
    ).toBeInTheDocument();
  });

  it('renders primitive fields with human-readable labels', async () => {
    expect(await screen.findByText('Director')).toBeInTheDocument();
    expect(screen.getByText('George Lucas')).toBeInTheDocument();
    expect(screen.getByText('Release date')).toBeInTheDocument();
    expect(screen.getByText('25.05.1977')).toBeInTheDocument();
  });

  it('does not render the url prop', async () => {
    await screen.findByRole('heading', { name: 'A New Hope' });
    expect(screen.queryByText('https://swapi.dev/api/films/1/')).not.toBeInTheDocument();
  });

  it.each([
    ['Luke Skywalker', '/people/1'],
    ['Darth Vader', '/people/2'],
    ['Tatooine', '/planets/1'],
    ['Hoth', '/planets/2'],
    ['X-wing', '/starships/12'],
    ['TIE Advanced x1', '/starships/22'],
    ['Sand Crawler', '/vehicles/4'],
    ['Snowspeeder', '/vehicles/6'],
    ['Human', '/species/1'],
    ['Droid', '/species/2'],
  ])('links related resource %s to %s', async (name, href) => {
    expect(await screen.findByRole('link', { name })).toHaveAttribute('href', href);
  });

  it('renders the breadcrumbs', async () => {
    expect(await screen.findByRole('link', { name: 'Films' })).toHaveAttribute('href', '/films');
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
  });
});

describe('FilmDetail – error state', () => {
  it('shows an error message when the film request fails', async () => {
    server.use(http.get('*/api/films/:id/', () => new HttpResponse(null, { status: 500 })));

    renderWithProviders(<FilmDetail id="1" />);

    expect(await screen.findByText('Failed to load data.')).toBeInTheDocument();
  });

  it('shows a loading indicator while the film is pending', async () => {
    renderWithProviders(<FilmDetail id="1" />);

    expect(screen.getByLabelText('Loading')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByLabelText('Loading')).not.toBeInTheDocument());
  });
});
