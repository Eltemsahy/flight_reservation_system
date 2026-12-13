import assert from 'node:assert/strict';
import { createServer, type Server } from 'node:http';
import { once } from 'node:events';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../src/app.js';

describe('application API', () => {
  let upstream: ReturnType<typeof createServer>;
  let application: Server;
  let apiUrl = '';

  before(async () => {
    upstream = createServer((request, response) => {
      const chunks: Buffer[] = [];
      request.on('data', (chunk: Buffer) => chunks.push(chunk));
      request.on('end', () => {
        response.writeHead(200, { 'Content-Type': 'application/json' });
        response.end(JSON.stringify({
          method: request.method,
          url: request.url,
          authorization: request.headers.authorization,
          body: Buffer.concat(chunks).toString(),
        }));
      });
    });
    upstream.listen(0, '127.0.0.1');
    await once(upstream, 'listening');
    const upstreamAddress = upstream.address();
    assert(upstreamAddress && typeof upstreamAddress !== 'string');

    application = createApp(`http://127.0.0.1:${upstreamAddress.port}`)
      .listen(0, '127.0.0.1');
    await once(application, 'listening');
    const applicationAddress = application.address();
    assert(applicationAddress && typeof applicationAddress !== 'string');
    apiUrl = `http://127.0.0.1:${applicationAddress.port}`;
  });

  after(() => {
    application.close();
    upstream.close();
  });

  it('reports server health', async () => {
    const response = await fetch(`${apiUrl}/health`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: 'ok' });
  });

  it('forwards API paths, query strings, and authorization headers', async () => {
    const response = await fetch(`${apiUrl}/api/flight_details?limit=10`, {
      headers: { Authorization: 'Bearer test-token' },
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      method: 'GET',
      url: '/flight_details?limit=10',
      authorization: 'Bearer test-token',
      body: '',
    });
  });

  it('forwards non-GET methods and request bodies', async () => {
    const response = await fetch(`${apiUrl}/api/rpc/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'test', password: 'secret' }),
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      method: 'POST',
      url: '/rpc/login',
      body: JSON.stringify({ username: 'test', password: 'secret' }),
    });
  });
});
