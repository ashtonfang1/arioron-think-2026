// Static-asset Worker for Iron Council: serves the Vite build from env.ASSETS.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/health') {
      return new Response('ok', { headers: { 'content-type': 'text/plain' } });
    }

    const res = await env.ASSETS.fetch(request);
    const isAsset = url.pathname.startsWith('/assets/') || /\.[a-z0-9]+$/i.test(url.pathname);

    // The SPA setting makes asset misses come back as index.html. Turn that into a real 404,
    // so a broken file never looks like a valid page.
    if (isAsset && (res.headers.get('content-type') || '').includes('text/html')) {
      return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain' } });
    }
    if (res.status !== 404) return res;

    // SPA fallback for page navigations only.
    const wantsHtml = (request.headers.get('accept') || '').includes('text/html');
    if (!wantsHtml || isAsset) return res;

    const index = await env.ASSETS.fetch(new Request(new URL('/index.html', url), request));
    return index.status === 200 ? index : res;
  },
};
