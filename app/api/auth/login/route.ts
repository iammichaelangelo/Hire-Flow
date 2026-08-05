import {NextResponse} from "next/server";
import {createHash, timingSafeEqual} from "node:crypto";
import {AUTH_COOKIE_NAME, createAuthToken, isAuthConfigured} from "@/lib/auth";

export const runtime = "nodejs";

function safeEqual(left: string, right: string) {
  const leftHash = createHash("sha256").update(left).digest();
  const rightHash = createHash("sha256").update(right).digest();
  return timingSafeEqual(leftHash, rightHash);
}

export async function POST(request: Request) {
  if (!isAuthConfigured()) {
    return NextResponse.json(
      {error: "Admin access is not configured. Add the HireFlow admin environment variables first."},
      {status: 500},
    );
  }

  let body: {email?: string; password?: string};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({error: "Invalid sign-in request."}, {status: 400});
  }

  const email = body.email?.trim().toLowerCase() ?? "";
  const password = body.password ?? "";
  const expectedEmail = process.env.HIREFLOW_ADMIN_EMAIL!.trim().toLowerCase();
  const expectedPassword = process.env.HIREFLOW_ADMIN_PASSWORD!;

  if (!safeEqual(email, expectedEmail) || !safeEqual(password, expectedPassword)) {
    return NextResponse.json({error: "Incorrect admin email or password."}, {status: 401});
  }

  const response = NextResponse.json({ok: true});
  response.cookies.set({
    name: AUTH_COOKIE_NAME,
    value: await createAuthToken(email),
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 8 * 60 * 60,
  });
  return response;
}
