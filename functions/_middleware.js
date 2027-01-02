const LAB_CONTENT_PREFIX_RE =
  /^\/(?:os|networks|system-design|cybersecurity|frontend|backend|cloud|devops|ml)-content\//i;
const LAB_ASSET_EXT_RE =
  /\.(?:svg|webp|png|jpe?g|gif|avif|css|js|mjs|json|jsonl|csv|pcap|zip|ipynb|py|c|sql|md|txt|woff2?)$/i;

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const host = url.hostname.toLowerCase();

  // 301 redirect all www.prepspaces.com requests to prepspaces.com, preserving pathname, query string, and protocol
  if (host === "www.prepspaces.com") {
    url.hostname = "prepspaces.com";
    url.protocol = "https:";
    return Response.redirect(url.toString(), 301);
  }

  const response = await context.next();
  const headers = new Headers(response.headers);

  // Prevent staging and Cloudflare Pages preview deployments from competing with production
  const isNonProdHost =
    host.endsWith(".pages.dev") ||
    host.startsWith("staging.") ||
    host.includes("-staging.");

  if (isNonProdHost) {
    headers.set("X-Robots-Tag", "noindex, nofollow");
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }

  // Exclude standalone thin lab/demo HTML pages (whether .html, extensionless, or directory index)
  // while keeping educational SVGs/WebPs/JS/downloads inside /*-content/ crawlable.
  if (LAB_CONTENT_PREFIX_RE.test(url.pathname)) {
    const isHtmlEndpoint =
      /\.html$/i.test(url.pathname) ||
      url.pathname.includes("/demos/") ||
      !LAB_ASSET_EXT_RE.test(url.pathname);
    if (isHtmlEndpoint) {
      headers.set("X-Robots-Tag", "noindex, follow");
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    }
  }

  return response;
}
