export async function onRequest(context) {
  const url = new URL(context.request.url);

  // 301 redirect all www.prepspaces.com requests to prepspaces.com, preserving pathname, query string, and protocol
  if (url.hostname === "www.prepspaces.com") {
    url.hostname = "prepspaces.com";
    url.protocol = "https:";
    return Response.redirect(url.toString(), 301);
  }

  // Serve the prerendered DSA Arena SPA shell for dynamic sub-routes while preserving the exact URL
  // (avoids Cloudflare Pages `_redirects` stripping `.html` via 308 and dropping the subpath).
  if (
    url.pathname === "/practice/dsa/progress" ||
    url.pathname.startsWith("/practice/dsa/topics/") ||
    url.pathname.startsWith("/practice/dsa/problems/")
  ) {
    const shellUrl = new URL("/practice/dsa", url.origin);
    return context.env.ASSETS.fetch(shellUrl);
  }

  return context.next();
}
