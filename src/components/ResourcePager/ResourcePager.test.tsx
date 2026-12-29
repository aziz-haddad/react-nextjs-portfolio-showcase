import { HttpResponse, http } from 'msw';

import { server } from '@/mocks/server';
import { renderWithProviders, screen } from '@/test/test-utils';

import ResourcePager from './ResourcePager';

describe('ResourcePager', () => {
  it('links to the next resource on the first item, with no previous link', async () => {
    renderWithProviders(<ResourcePager resource="people" id="1" />);

    const next = await screen.findByRole('link', { name: /next.*darth vader/i });
    expect(next).toHaveAttribute('href', '/people/2');
    expect(next).toHaveAttribute('rel', 'next');
    expect(screen.queryByRole('link', { name: /previous/i })).not.toBeInTheDocument();
  });

  it('links to the previous resource on the last item, with no next link', async () => {
    renderWithProviders(<ResourcePager resource="starships" id="22" />);

    expect(await screen.findByRole('link', { name: /previous.*x-wing/i })).toHaveAttribute(
      'href',
      '/starships/12'
    );
    expect(screen.queryByRole('link', { name: /next/i })).not.toBeInTheDocument();
  });

  it('renders nothing when the list cannot be loaded', async () => {
    let requested = false;
    server.use(
      http.get('*/api/people/', () => {
        requested = true;
        return new HttpResponse(null, { status: 500 });
      })
    );
    renderWithProviders(<ResourcePager resource="people" id="1" />);

    await vi.waitFor(() => expect(requested).toBe(true));
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });
});
