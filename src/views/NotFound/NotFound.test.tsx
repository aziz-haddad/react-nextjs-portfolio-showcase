import { renderWithProviders, screen } from '@/test/test-utils';

import NotFound from './NotFound';

describe('NotFound', () => {
  it('explains the page is missing and links home', () => {
    renderWithProviders(<NotFound />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      "These aren't the droids you're looking for."
    );
    expect(screen.getByRole('link', { name: 'Home page' })).toHaveAttribute('href', '/');
  });
});
