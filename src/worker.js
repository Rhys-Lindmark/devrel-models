// ai.rhyslindmark.com/auto-devrel/models : today's LLM model IDs and prices, for coding agents.
// Mounted by rhyslindmark-website's middleware, which strips the /auto-devrel/models prefix
// (so "/" here is /auto-devrel/models there) and maps /auto-devrel/models.md to /index.md.
import { build, markdown, html } from './models.js';

const SOURCE = 'https://openrouter.ai/api/v1/models';

async function data() {
	const res = await fetch(SOURCE, { cf: { cacheTtl: 3600, cacheEverything: true } });
	if (!res.ok) throw new Error(`OpenRouter ${res.status}`);
	return build((await res.json()).data || []);
}

const prefersMarkdown = (accept = '') => {
	const md = accept.search(/text\/(?:x-)?markdown/i);
	const h = accept.search(/text\/html/i);
	return md >= 0 && (h < 0 || md < h);
};

export default {
	async fetch(request) {
		if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
		const { pathname } = new URL(request.url);
		const headers = { 'Cache-Control': 'public, max-age=900', 'Access-Control-Allow-Origin': '*', Vary: 'Accept' };
		let d;
		try {
			d = await data();
		} catch (err) {
			return new Response(`Model list unavailable right now (${err.message}). Try https://openrouter.ai/api/v1/models directly.`, { status: 502 });
		}
		if (pathname === '/models.json') {
			return Response.json({ generated: d.generated, source: SOURCE, models: d.all }, { headers });
		}
		if (pathname === '/index.md' || pathname === '/llms.txt' || (pathname === '/' && prefersMarkdown(request.headers.get('accept') || ''))) {
			return new Response(markdown(d), { headers: { ...headers, 'Content-Type': 'text/markdown; charset=utf-8' } });
		}
		if (pathname === '/' || pathname === '/index.html') {
			return new Response(html(d), { headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8', Link: '<https://ai.rhyslindmark.com/auto-devrel/models.md>; rel="alternate"; type="text/markdown"' } });
		}
		return new Response('Not found. Try https://ai.rhyslindmark.com/auto-devrel/models.md', { status: 404 });
	},
};
