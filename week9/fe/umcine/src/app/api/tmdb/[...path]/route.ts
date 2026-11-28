import { env } from "@/config/env";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const path = (await params).path.join("/");
  if (!/^(?:movie\/(?:popular|\d+)|search\/movie)$/.test(path)) {
    return new Response(null, { status: 404 });
  }
  if (!env.tmdbAccessToken) {
    return new Response(null, { status: 503 });
  }

  const search = new URL(request.url).search;
  try {
    const response = await fetch(env.tmdbApiBaseUrl + "/" + path + search, {
      headers: { Authorization: "Bearer " + env.tmdbAccessToken },
      cache: "no-store",
    });
    const contentType = response.headers.get("Content-Type") ?? "application/json";
    return new Response(response.body, {
      status: response.status,
      headers: { "Content-Type": contentType },
    });
  } catch {
    return new Response(null, { status: 502 });
  }
}
