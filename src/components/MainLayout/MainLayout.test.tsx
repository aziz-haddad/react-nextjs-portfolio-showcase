import { renderWithProviders, screen } from '@/test/test-utils';

import MainLayout from './MainLayout';

describe('MainLayout', () => {
  it('renders the navigation and the page inside a single main landmark', () => {
    renderWithProviders(
      <MainLayout>
        <p>page content</p>
      </MainLayout>
    );

    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument();
    expect(screen.getAllByRole('main')).toHaveLength(1);
    expect(screen.getByRole('main')).toHaveTextContent('page content');
  });
});
