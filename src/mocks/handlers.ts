import { HttpResponse, http } from 'msw';

import { findOne, findPage, isResourceType } from './db';

export const handlers = [
  http.get('*/api/:resource/', ({ params, request }) => {
    const resource = String(params.resource);
    if (!isResourceType(resource)) return new HttpResponse(null, { status: 404 });

    const page = Number(new URL(request.url).searchParams.get('page') ?? 1);
    return HttpResponse.json(findPage(resource, page));
  }),

  http.get('*/api/:resource/:id/', ({ params }) => {
    const resource = String(params.resource);
    const item = isResourceType(resource) ? findOne(resource, String(params.id)) : undefined;
    return item ? HttpResponse.json(item) : new HttpResponse(null, { status: 404 });
  }),
];
