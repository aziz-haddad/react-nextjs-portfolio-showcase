import { fireEvent, renderWithProviders, screen } from '@/test/test-utils';
import { getResourceImageUrl } from '@/utilities/string-utilities';

import ResourceImage from './ResourceImage';

describe('ResourceImage', () => {
  it('renders the picture for the resource with alt text', () => {
    renderWithProviders(<ResourceImage resource="people" id="1" alt="Luke Skywalker" />);

    const image = screen.getByRole('img', { name: 'Luke Skywalker' });
    expect(image.getAttribute('src')).toContain(
      encodeURIComponent(getResourceImageUrl('people', '1'))
    );
  });

  it('falls back to a decorative placeholder when the picture fails to load', () => {
    const { container } = renderWithProviders(
      <ResourceImage resource="planets" id="99" alt="Unknown planet" />
    );

    fireEvent.error(screen.getByRole('img', { name: 'Unknown planet' }));

    expect(screen.queryByRole('img', { name: 'Unknown planet' })).not.toBeInTheDocument();
    expect(container.querySelector('[aria-hidden="true"] svg')).toBeInTheDocument();
  });

  it('retries when it is given another resource after a failure', () => {
    const { rerender } = renderWithProviders(
      <ResourceImage resource="planets" id="99" alt="Unknown planet" />
    );
    fireEvent.error(screen.getByRole('img', { name: 'Unknown planet' }));

    rerender(<ResourceImage resource="planets" id="1" alt="Tatooine" />);

    expect(screen.getByRole('img', { name: 'Tatooine' })).toBeInTheDocument();
  });
});
