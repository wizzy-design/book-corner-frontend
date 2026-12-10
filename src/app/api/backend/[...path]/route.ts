import { NextResponse } from "next/server";

const rawBaseUrl =
  process.env.NEXT_PUBLIC_API_URL || "https://book-corner-api.onrender.com";
const API_BASE_URL = rawBaseUrl.replace(/\/+$/, "");

async function proxyRequest(
  request: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const targetPath = path.map((segment) => encodeURIComponent(segment)).join("/");
  const { search } = new URL(request.url);
  const targetUrl = `${API_BASE_URL}/${targetPath}${search}`;

  const headers: Record<string, string> = {};
  const contentType = request.headers.get("content-type");
  const authorization = request.headers.get("authorization");

  if (contentType) {
    headers["Content-Type"] = contentType;
  }
  if (authorization) {
    headers["Authorization"] = authorization;
  }

  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  const body = hasBody ? await request.text() : undefined;

  try {
    const upstream = await fetch(targetUrl, {
      method: request.method,
      headers,
      body,
      cache: "no-store",
    });

    if (upstream.status === 204) {
      return new NextResponse(null, { status: 204 });
    }

    const text = await upstream.text();
    const upstreamContentType =
      upstream.headers.get("content-type") || "application/json";

    return new NextResponse(text, {
      status: upstream.status,
      headers: {
        "Content-Type": upstreamContentType,
      },
    });
  } catch (error) {
    console.error(`Error proxying ${request.method} /${targetPath}:`, error);
    return NextResponse.json(
      {
        error: {
          code: "upstream_error",
          message: "Unable to reach backend service.",
        },
      },
      { status: 502 }
    );
  }
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
