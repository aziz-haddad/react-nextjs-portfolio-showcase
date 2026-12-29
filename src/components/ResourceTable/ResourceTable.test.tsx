import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';

import { server } from '@/mocks/server';
import { renderWithProviders, screen } from '@/test/test-utils';

import ResourceTable from './ResourceTable';

type Row = { name: string; url: string };

const columns = [{ title: 'Name', dataIndex: 'name' }];

const makePage = (page: number, count = 25) => ({
  count,
  next: null,
  previous: null,
  results: Array.from({ length: 10 }, (_, i) => ({
    name: `Planet ${(page - 1) * 10 + i + 1}`,
    url: `https://swapi.dev/api/planets/${(page - 1) * 10 + i + 1}/`,
  })),
});

describe('ResourceTable', () => {
  it('renders rows from the API', async () => {
    renderWithProviders(
      <ResourceTable<Row> title="Planets" resource="planets" columns={columns} />
    );

    expect(await screen.findByText('Tatooine')).toBeInTheDocument();
    expect(screen.getByText('Hoth')).toBeInTheDocument();
  });

  it('shows a thumbnail for each row in a labelled avatar column', async () => {
    const { container } = renderWithProviders(
      <ResourceTable<Row> title="Planets" resource="planets" columns={columns} />
    );

    await screen.findByText('Tatooine');
    expect(screen.getByRole('columnheader', { name: 'Picture' })).toBeInTheDocument();
    expect(container.querySelectorAll('tbody img')).toHaveLength(2);
  });

  it('hides pagination when everything fits on one page', async () => {
    renderWithProviders(
      <ResourceTable<Row> title="Planets" resource="planets" columns={columns} />
    );

    await screen.findByText('Tatooine');
    expect(screen.queryByRole('button', { name: 'Page 2' })).not.toBeInTheDocument();
  });

  it('requests the next page when paginating', async () => {
    server.use(
      http.get('*/api/planets/', ({ request }) => {
        const page = Number(new URL(request.url).searchParams.get('page'));
        return HttpResponse.json(makePage(page));
      })
    );
    const user = userEvent.setup();
    renderWithProviders(
      <ResourceTable<Row> title="Planets" resource="planets" columns={columns} />
    );

    expect(await screen.findByText('Planet 1')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Page 2' }));

    expect(await screen.findByText('Planet 11')).toBeInTheDocument();
    expect(screen.queryByText('Planet 1')).not.toBeInTheDocument();
  });

  it('shows an error message using the lower-cased title', async () => {
    server.use(http.get('*/api/planets/', () => new HttpResponse(null, { status: 500 })));

    renderWithProviders(
      <ResourceTable<Row> title="Planets" resource="planets" columns={columns} />
    );

    expect(await screen.findByText('Failed to load planets.')).toBeInTheDocument();
  });
});
