import userEvent from '@testing-library/user-event';

import { renderWithProviders, screen } from '@/test/test-utils';

import ErrorFallback from './ErrorFallback';

describe('ErrorFallback', () => {
  it('reports the error and lets the user retry', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const reset = vi.fn();
    const error = new Error('boom');
    const user = userEvent.setup();

    renderWithProviders(<ErrorFallback error={error} reset={reset} />);

    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(consoleError).toHaveBeenCalledWith(error);

    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(reset).toHaveBeenCalledOnce();

    consoleError.mockRestore();
  });
});
