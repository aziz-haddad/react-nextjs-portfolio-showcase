import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';

import { server } from '@/mocks/server';
import { renderWithProviders, screen, within } from '@/test/test-utils';

import Films from './Films';

const getTitlesInOrder = () =>
  screen
    .getAllByRole('row')
    .slice(1)
    .map((row) => within(row).getAllByRole('cell')[0]?.textContent);

describe('Films', () => {
  it('renders the films with links to their detail page', async () => {
    renderWithProviders(<Films />);

    expect(await screen.findByRole('link', { name: 'A New Hope' })).toHaveAttribute(
      'href',
      '/films/1'
    );
    expect(screen.getByRole('link', { name: 'The Empire Strikes Back' })).toHaveAttribute(
      'href',
      '/films/2'
    );
  });

  it('formats release dates', async () => {
    renderWithProviders(<Films />);

    expect(await screen.findByText('25.05.1977')).toBeInTheDocument();
    expect(screen.getByText('21.05.1980')).toBeInTheDocument();
  });

  it('sorts by director when the column header is clicked', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Films />);
    await screen.findByText('A New Hope');

    expect(getTitlesInOrder()).toEqual(['A New Hope', 'The Empire Strikes Back']);

    await user.click(screen.getByRole('columnheader', { name: /Director/ }));

    // "George Lucas" < "Irvin Kershner" ascending; clicking again sorts descending.
    expect(getTitlesInOrder()).toEqual(['A New Hope', 'The Empire Strikes Back']);
    await user.click(screen.getByRole('columnheader', { name: /Director/ }));
    expect(getTitlesInOrder()).toEqual(['The Empire Strikes Back', 'A New Hope']);
  });

  it('shows an error message when the request fails', async () => {
    server.use(http.get('*/api/films/', () => new HttpResponse(null, { status: 500 })));

    renderWithProviders(<Films />);

    expect(await screen.findByText('Failed to load films.')).toBeInTheDocument();
  });
});
