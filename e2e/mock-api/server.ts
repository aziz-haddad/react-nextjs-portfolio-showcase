/**
 * Tiny SWAPI-compatible mock server for E2E tests. Next.js fetches on the server (RSC prefetch)
 * *and* in the browser, so intercepting in the browser alone (page.route) is not enough:
 * both sides point at this server via NEXT_PUBLIC_API_BASE_URL.
 */
import { createServer } from 'node:http';

import { findOne, findPage, isResourceType } from '../../src/mocks/db';

const port = Number(process.env.MOCK_API_PORT ?? 4010);

const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', `http://localhost:${port}`);
  const [prefix, resource, id] = url.pathname.split('/').filter(Boolean);

  const send = (status: number, body?: unknown) => {
    res.writeHead(status, {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    });
    res.end(body === undefined ? undefined : JSON.stringify(body));
  };

  if (url.pathname === '/health') return send(200, { ok: true });
  if (prefix !== 'api' || !resource || !isResourceType(resource)) return send(404);

  if (!id) return send(200, findPage(resource, Number(url.searchParams.get('page') ?? 1)));

  const item = findOne(resource, id);
  return item ? send(200, item) : send(404, { detail: 'Not found' });
});

server.listen(port, () => {
  console.info(`Mock SWAPI listening on http://localhost:${port}/api`);
});
