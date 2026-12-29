import { renderWithProviders, screen } from '@/test/test-utils';

import DataEntry from './DataEntry';

describe('DataEntry', () => {
  it('turns the key into a readable label', () => {
    renderWithProviders(<DataEntry label="eye_color" value="blue" />);

    expect(screen.getByText('Eye color')).toBeInTheDocument();
    expect(screen.getByText('blue')).toBeInTheDocument();
  });

  it('formats ISO dates', () => {
    renderWithProviders(<DataEntry label="release_date" value="1977-05-25" />);

    expect(screen.getByText('25.05.1977')).toBeInTheDocument();
  });

  it.each(['172', '19BBY', 'n/a'])('does not treat %o as a date', (value) => {
    renderWithProviders(<DataEntry label="field" value={value} />);

    expect(screen.getByText(value)).toBeInTheDocument();
  });

  it.each([undefined, '', null, false])('renders a dash for empty value %o', (value) => {
    renderWithProviders(<DataEntry label="mass" value={value} />);

    expect(screen.getByText('-')).toBeInTheDocument();
  });

  it('renders React nodes untouched', () => {
    renderWithProviders(<DataEntry label="homeworld" value={<a href="/planets/1">Tatooine</a>} />);

    expect(screen.getByRole('link', { name: 'Tatooine' })).toHaveAttribute('href', '/planets/1');
  });
});
