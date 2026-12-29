import { renderWithProviders, screen } from '@/test/test-utils';

import ResourceDetails from './ResourceDetails';

const data = {
  name: 'Tatooine',
  climate: 'arid',
  terrain: 'desert',
  residents: ['https://swapi.dev/api/people/1/'],
  url: 'https://swapi.dev/api/planets/1/',
};

const defaults = {
  title: 'Tatooine',
  data,
  isPending: false,
  isError: false,
  backLink: { href: '/planets', label: 'Planets' },
  resource: 'planets' as const,
  id: '1',
};

describe('ResourceDetails', () => {
  it('renders the heading, breadcrumbs and string fields', () => {
    renderWithProviders(<ResourceDetails {...defaults} />);

    expect(screen.getByRole('heading', { level: 1, name: 'Tatooine' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Planets' })).toHaveAttribute('href', '/planets');
    expect(screen.getByText('Climate')).toBeInTheDocument();
    expect(screen.getByText('arid')).toBeInTheDocument();
  });

  it('never renders url, name or non-string fields as entries', () => {
    renderWithProviders(<ResourceDetails {...defaults} />);

    expect(screen.queryByText('Url')).not.toBeInTheDocument();
    expect(screen.queryByText('Residents')).not.toBeInTheDocument();
  });

  it('hides fields listed in hiddenProps', () => {
    renderWithProviders(<ResourceDetails {...defaults} hiddenProps={['terrain']} />);

    expect(screen.queryByText('desert')).not.toBeInTheDocument();
  });

  it('renders the picture', () => {
    renderWithProviders(<ResourceDetails {...defaults} />);

    expect(screen.getByRole('img', { name: 'Tatooine' })).toBeInTheDocument();
  });

  it('renders previous/next links', async () => {
    renderWithProviders(<ResourceDetails {...defaults} />);

    expect(await screen.findByRole('link', { name: /next.*hoth/i })).toHaveAttribute(
      'href',
      '/planets/2'
    );
  });

  it('renders children below the fields', () => {
    renderWithProviders(
      <ResourceDetails {...defaults}>
        <p>extra content</p>
      </ResourceDetails>
    );

    expect(screen.getByText('extra content')).toBeInTheDocument();
  });

  it('renders a spinner while pending', () => {
    renderWithProviders(<ResourceDetails {...defaults} data={undefined} isPending />);

    expect(screen.getByLabelText('Loading')).toBeInTheDocument();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('renders an error message on failure', () => {
    renderWithProviders(<ResourceDetails {...defaults} data={undefined} isError />);

    expect(screen.getByText('Failed to load data.')).toBeInTheDocument();
  });
});
