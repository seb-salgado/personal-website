// Forwards Umami analytics events from sebsalgado.com/u/api/send to Umami Cloud, so ad
// blockers that block umami.is don't drop the visit. Umami would otherwise see Vercel's
// server IP, so the visitor's own IP goes in the payload: Umami uses it for the visitor's
// country and city, and to tell one visitor's session from another's.

const UMAMI_SEND_URL = "https://gateway.umami.is/api/send";
const WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;

const FORWARDED_HEADERS = ["user-agent", "x-umami-cache", "x-umami-website-id", "x-umami-hostname"];

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);

  // Only relay events for this site, so the route can't be used to send to other sites.
  if (!WEBSITE_ID || body?.payload?.website !== WEBSITE_ID) {
    return new Response(null, { status: 403 });
  }

  // On Vercel the first x-forwarded-for entry is the visitor's IP (Vercel sets it).
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip");
  if (ip) body.payload.ip = ip;
  else delete body.payload.ip;

  const headers = new Headers({ "content-type": "application/json" });
  for (const name of FORWARDED_HEADERS) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  const response = await fetch(UMAMI_SEND_URL, { method: "POST", headers, body: JSON.stringify(body) });

  return new Response(await response.text(), {
    status: response.status,
    headers: { "content-type": response.headers.get("content-type") ?? "application/json" },
  });
}
