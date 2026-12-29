import type { ComponentType } from 'react';
import { renderWithProviders, screen, within } from '@/test/test-utils';
import People from '@/views/People/People';
import Planets from '@/views/Planets/Planets';
import SpeciesList from '@/views/Species/Species';
import Starships from '@/views/Starships/Starships';
import Vehicles from '@/views/Vehicles/Vehicles';

/** Every list page shares ResourceTable; these cases check each one is wired to the right resource. */
const cases: {
  name: string;
  View: ComponentType;
  rows: [string, string][];
  columns: string[];
}[] = [
  {
    name: 'People',
    View: People,
    rows: [
      ['Luke Skywalker', '/people/1'],
      ['Darth Vader', '/people/2'],
    ],
    columns: ['Name', 'Gender', 'Birth Year'],
  },
  {
    name: 'Planets',
    View: Planets,
    rows: [
      ['Tatooine', '/planets/1'],
      ['Hoth', '/planets/2'],
    ],
    columns: ['Name', 'Climate', 'Population'],
  },
  {
    name: 'Starships',
    View: Starships,
    rows: [
      ['X-wing', '/starships/12'],
      ['TIE Advanced x1', '/starships/22'],
    ],
    columns: ['Name', 'Model', 'Manufacturer'],
  },
  {
    name: 'Vehicles',
    View: Vehicles,
    rows: [
      ['Sand Crawler', '/vehicles/4'],
      ['Snowspeeder', '/vehicles/6'],
    ],
    columns: ['Name', 'Model', 'Manufacturer'],
  },
  {
    name: 'Species',
    View: SpeciesList,
    rows: [
      ['Human', '/species/1'],
      ['Droid', '/species/2'],
    ],
    columns: ['Name', 'Classification', 'Language'],
  },
];

describe.each(cases)('$name list page', ({ name, View, rows, columns }) => {
  beforeEach(() => {
    renderWithProviders(<View />);
  });

  it('renders the page heading and breadcrumb', async () => {
    expect(await screen.findByRole('heading', { level: 1, name })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
  });

  it('renders the column headers', async () => {
    const table = await screen.findByRole('table');
    for (const column of columns) {
      expect(within(table).getByRole('columnheader', { name: column })).toBeInTheDocument();
    }
  });

  it('links each row to its detail page', async () => {
    for (const [label, href] of rows) {
      expect(await screen.findByRole('link', { name: label })).toHaveAttribute('href', href);
    }
  });
});
