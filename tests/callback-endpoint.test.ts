import { expect, it } from 'vitest';
import { POST } from '../src/pages/api/spike-callback';

const post = (body: BodyInit, type?: string) =>
  POST({ request: new Request('http://local/api/spike-callback/', { method: 'POST', body, duplex: 'half', headers: type ? { 'content-type': type } : {} } as RequestInit) } as never);

it('caps the body by the bytes received, without trusting Content-Length', async () => {
  const chunked = new ReadableStream({
    start(c) { c.enqueue(new TextEncoder().encode(`preferredName=${'a'.repeat(5000)}`)); c.close(); },
  });
  expect((await post(chunked, 'application/x-www-form-urlencoded')).status).toBe(413);
});

it('refuses file uploads', async () => {
  const upload = new FormData();
  upload.set('upload', new Blob(['x']), 'x.txt');
  expect((await post(upload)).status).toBe(415);
});
