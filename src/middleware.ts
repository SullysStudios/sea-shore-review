import { defineMiddleware } from 'astro:middleware';
import { securityHeaders } from './lib/security-headers';

export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  // The dev server relies on inline scripts.
  if (import.meta.env.DEV) return response;
  const secured = new Response(response.body, response);
  for (const [name, value] of Object.entries(securityHeaders)) secured.headers.set(name, value);
  return secured;
});
