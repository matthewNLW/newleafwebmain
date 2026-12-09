const isAllowedOrigin = (orig) => {
  if (!orig) return false;
  return (
    orig === "https://newleafweb.com" ||
    orig === "https://www.newleafweb.com" ||
    orig === "https://newleafweb.netlify.app" ||
    /^https:\/\/[a-z0-9-]+--newleafweb\.netlify\.app$/i.test(orig) ||
    orig === "http://localhost:8888" ||
    orig === "http://127.0.0.1:8888"
  );
};

export default async (request, context) => {
  const url = new URL(request.url);
  const rawPath = url.pathname.toLowerCase();

  // 1. Decode URI safely to catch percent-encoded dotfile probes (/%2eenv, /%2egit/config) and malformed encodings
  let decodedPath = "";
  try {
    decodedPath = decodeURIComponent(url.pathname).toLowerCase();
  } catch {
    return new Response("Bad Request", { status: 400 });
  }

  // 2. Block path traversal, encoded slashes, hidden VCS/env paths, and sensitive file extensions
  const sensitivePathPattern = /(^|\/)(\.git|\.env|\.svn|\.hg)(\/|\.|$)/;
  const sensitiveExtensions = [".php", ".env", ".git", ".sql", ".bak", ".config", ".ini", ".sh", ".log"];
  if (
    decodedPath.includes("..") ||
    decodedPath.includes("\\") ||
    rawPath.includes("%2f") ||
    sensitivePathPattern.test(decodedPath) ||
    sensitiveExtensions.some((ext) => decodedPath.endsWith(ext))
  ) {
    return new Response("Forbidden Access", { status: 403 });
  }

  // 3. Block aggressive scraper bots while allowing legitimate search & AI indexing crawlers
  const userAgent = (request.headers.get("user-agent") || "").toLowerCase();
  const aggressiveBots = ["dotbot", "mj12bot", "petalbot", "bytespider", "liebaofast"];
  if (aggressiveBots.some((bot) => userAgent.includes(bot))) {
    return new Response("Access Denied: Automated traffic not permitted.", { status: 403 });
  }

  // 4. Enforce same-origin / CSRF protection on POST requests (e.g. Netlify Forms submissions)
  if (request.method === "POST") {
    const secFetchSite = (request.headers.get("sec-fetch-site") || "").toLowerCase();
    if (secFetchSite === "cross-site") {
      return new Response("Forbidden: Cross-site POST rejected.", { status: 403 });
    }

    const origin = request.headers.get("origin") || "";
    if (origin) {
      if (!isAllowedOrigin(origin)) {
        return new Response("Forbidden: Untrusted origin.", { status: 403 });
      }
    } else {
      const referer = request.headers.get("referer") || "";
      let refererOrigin = "";
      try {
        refererOrigin = referer ? new URL(referer).origin : "";
      } catch {
        refererOrigin = "";
      }
      if (!isAllowedOrigin(refererOrigin)) {
        return new Response("Forbidden: Missing or untrusted origin.", { status: 403 });
      }
    }
  }

  return await context.next();
};
