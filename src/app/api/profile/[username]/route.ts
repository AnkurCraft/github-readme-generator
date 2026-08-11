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

function getErrorStatus(code: string): number {
  switch (code) {
    case "USER_NOT_FOUND":
    case "REPO_NOT_FOUND":
      return 404;

    case "RATE_LIMITED":
      return 429;

    case "FORBIDDEN":
      return 403;

    case "NETWORK_ERROR":
      return 502;

    default:
      return 500;
  }
}

export async function GET(
  request: NextRequest,
  context: {
    params: Promise<{ username: string }>;
  },
) {
  const { username } = await context.params;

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
    return NextResponse.json(
      {
        error: result.error.code,
        message: result.error.message,
      },
      {
        status: getErrorStatus(result.error.code),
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