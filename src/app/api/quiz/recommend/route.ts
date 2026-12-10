import { NextResponse } from "next/server";

const rawBaseUrl =
  process.env.NEXT_PUBLIC_API_URL || "https://book-corner-api.onrender.com";
const API_BASE_URL = rawBaseUrl.replace(/\/+$/, "");

export async function POST(request: Request) {
  try {
    const body = await request.text();
    const upstream = await fetch(`${API_BASE_URL}/quiz/recommend`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body,
      cache: "no-store",
    });

    const text = await upstream.text();
    const contentType =
      upstream.headers.get("content-type") || "application/json";

    return new NextResponse(text, {
      status: upstream.status,
      headers: {
        "Content-Type": contentType,
      },
    });
  } catch (error) {
    console.error("Error proxying /quiz/recommend:", error);
    return NextResponse.json(
      {
        error: {
          code: "upstream_error",
          message: "Unable to reach recommendation service.",
        },
      },
      { status: 502 }
    );
  }
}

