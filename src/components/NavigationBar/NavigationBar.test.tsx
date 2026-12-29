import { usePathname } from 'next/navigation';

import { renderWithProviders, screen } from '@/test/test-utils';

import NavigationBar from './NavigationBar';

describe('NavigationBar', () => {
  it('renders a link for every section', () => {
    renderWithProviders(<NavigationBar />);

    const nav = screen.getByRole('navigation', { name: 'Main navigation' });
    expect(nav).toBeInTheDocument();
    for (const section of ['Films', 'People', 'Planets', 'Starships', 'Species', 'Vehicles']) {
      expect(screen.getByRole('link', { name: section })).toHaveAttribute(
        'href',
        `/${section.toLowerCase()}`
      );
    }
  });

  it('links the logo to the home page', () => {
    renderWithProviders(<NavigationBar />);

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
  });

  it('highlights the section matching the current path, including detail pages', () => {
    vi.mocked(usePathname).mockReturnValue('/planets/1');

    renderWithProviders(<NavigationBar />);

    const selected = screen.getByRole('menuitem', { name: /planets/i });
    expect(selected).toHaveClass('ant-menu-item-selected');
    expect(screen.getByRole('menuitem', { name: /films/i })).not.toHaveClass(
      'ant-menu-item-selected'
    );
  });
});
