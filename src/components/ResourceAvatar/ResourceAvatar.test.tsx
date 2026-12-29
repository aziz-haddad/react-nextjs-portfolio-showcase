import { fireEvent, renderWithProviders } from '@/test/test-utils';
import { getResourceImageUrl } from '@/utilities/string-utilities';

import ResourceAvatar from './ResourceAvatar';

describe('ResourceAvatar', () => {
  it('renders a decorative thumbnail of the resource', () => {
    const { container } = renderWithProviders(<ResourceAvatar resource="vehicles" id="4" />);

    const image = container.querySelector('img');
    expect(image).toHaveAttribute('alt', '');
    expect(image?.getAttribute('src')).toContain(
      encodeURIComponent(getResourceImageUrl('vehicles', '4'))
    );
  });

  it('falls back to the section icon when the thumbnail fails to load', () => {
    const { container } = renderWithProviders(<ResourceAvatar resource="vehicles" id="999" />);

    fireEvent.error(container.querySelector('img') as HTMLImageElement);

    expect(container.querySelector('img')).not.toBeInTheDocument();
    expect(container.querySelector('svg')).toBeInTheDocument();
  });
});
