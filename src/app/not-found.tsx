import type { Metadata } from 'next';

import NotFound from '@/views/NotFound/NotFound';

export const metadata: Metadata = { title: 'Not found' };

export default function NotFoundPage() {
  return <NotFound />;
}
