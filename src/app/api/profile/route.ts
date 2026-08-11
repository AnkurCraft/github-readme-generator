import { NextRequest, NextResponse } from "next/server";
import { getProfileBundle } from "@/lib/github/profile";
import { checkProfileRateLimit } from "@/lib/rate-limit";

function getClientIp(request: NextRequest): string {
  const forwardedFor = request.headers.get("x-forwarded-for");

  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0];

    if (firstIp) {
      return firstIp.trim();
    }
  }

  return request.headers.get("x-real-ip") ?? "unknown";
}

export async function GET(request: NextRequest) {
  const username = request.nextUrl.searchParams.get("username");

  if (!username) {
    return NextResponse.json(
      {
        error: "USERNAME_REQUIRED",
        message: "A GitHub username is required.",
      },
      { status: 400 },
    );
  }

  const ip = getClientIp(request);
  const rateLimit = await checkProfileRateLimit(ip);

  const rateLimitHeaders = {
    "X-RateLimit-Limit": String(rateLimit.limit),
    "X-RateLimit-Remaining": String(rateLimit.remaining),
    "X-RateLimit-Reset": String(
      Math.ceil(rateLimit.resetAt / 1000),
    ),
  };

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: "RATE_LIMITED",
        message: "Too many profile requests. Please try again later.",
      },
      {
        status: 429,
        headers: {
          ...rateLimitHeaders,
          "Retry-After": String(
            Math.max(
              1,
              Math.ceil((rateLimit.resetAt - Date.now()) / 1000),
            ),
          ),
        },
      },
    );
  }

  const result = await getProfileBundle(username);

  if (!result.success) {
    const status =
      result.error.code === "USER_NOT_FOUND"
        ? 404
        : result.error.code === "RATE_LIMITED"
          ? 429
          : result.error.code === "FORBIDDEN"
            ? 403
            : 500;

    return NextResponse.json(
      {
        error: result.error.code,
        message: result.error.message,
      },
      {
        status,
        headers: rateLimitHeaders,
      },
    );
  }

  return NextResponse.json(
    {
      data: result.data,
    },
    {
      status: 200,
      headers: rateLimitHeaders,
    },
  );
}