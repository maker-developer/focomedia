import type { APIRoute } from 'astro';

/** /og/<slug>.png → lo genera el Worker abn-og (service binding OG) */
export const GET: APIRoute = async ({ locals, request, params }) => {
  const og = locals.runtime.env.OG;
  if (!og || !/^[a-z0-9-]{1,140}\.png$/.test(params.file ?? '')) {
    return Response.redirect(new URL('/og-default.png', request.url).toString(), 302);
  }
  const res = await og.fetch(new Request(request.url, { headers: { accept: 'image/png' } }));
  if (!res.ok) return Response.redirect(new URL('/og-default.png', request.url).toString(), 302);
  return new Response(res.body, { headers: res.headers });
};
