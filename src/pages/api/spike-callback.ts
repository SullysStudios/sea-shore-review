// B-03 technical trial: server route in the Workers runtime with fictional data.
// No persistence yet (B-11). Responses are never cached; input is never logged.
import type { APIRoute } from 'astro';
import { validateCallback, newReference } from '../../lib/callback';

export const prerender = false;

const headers = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex',
};

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers });
}

export const POST: APIRoute = async ({ request }) => {
  if (import.meta.env.PUBLIC_PREVIEW === '0') return new Response(null, { status: 404 });
  const type = request.headers.get('content-type') ?? '';
  if (!type.startsWith('application/x-www-form-urlencoded') && !type.startsWith('multipart/form-data')) {
    return json(415, { ok: false, error: 'unsupported_media_type' });
  }
  const length = Number(request.headers.get('content-length') ?? '0');
  if (length > 4096) return json(413, { ok: false, error: 'too_large' });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json(400, { ok: false, error: 'bad_form' });
  }
  if (form.has('upload') || [...form.values()].some((v) => typeof v !== 'string')) {
    return json(400, { ok: false, error: 'files_not_accepted' });
  }

  const result = validateCallback(form);
  if (!result.ok) {
    // Field names only; values stay out of the response and logs.
    console.log(JSON.stringify({ event: 'callback_invalid', fields: Object.keys(result.errors) }));
    return json(400, { ok: false, errors: result.errors });
  }

  console.log(JSON.stringify({ event: 'callback_valid', requestType: result.value.requestType }));
  return json(200, { ok: true, reference: newReference(), requestType: result.value.requestType });
};

export const ALL: APIRoute = () =>
  new Response(null, { status: 405, headers: { Allow: 'POST', 'Cache-Control': 'no-store' } });
