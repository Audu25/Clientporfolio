// Shared protections for the API routes and admin actions.

// Stops other websites using an endpoint from their visitors' browsers.
export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return !!origin && URL.parse(origin)?.host === request.headers.get("host");
}

// Vercel sets x-forwarded-for itself, so a visitor cannot choose this value there.
export function clientIp(headers: Headers) {
  return headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}
