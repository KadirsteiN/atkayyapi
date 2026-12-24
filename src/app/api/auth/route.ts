import { NextResponse, type NextRequest } from "next/server";
import {
  createSessionToken,
  isAuthenticatedRequest,
  SESSION_COOKIE_NAME,
  SESSION_COOKIE_OPTIONS,
  verifyAdminPassword,
} from "@/lib/auth";

export async function GET(request: NextRequest) {
  const authenticated = await isAuthenticatedRequest(request);
  return NextResponse.json({ authenticated });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { password?: unknown };
    const password = typeof body.password === "string" ? body.password : "";

    if (!verifyAdminPassword(password)) {
      return NextResponse.json(
        { error: "Girilen şifre hatalı" },
        { status: 401 }
      );
    }

    const token = await createSessionToken();
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE_NAME, token, SESSION_COOKIE_OPTIONS);
    return response;
  } catch (error) {
    console.error("Auth error:", error);
    return NextResponse.json(
      { error: "Oturum açılamadı, ortam değişkenlerini kontrol edin" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    ...SESSION_COOKIE_OPTIONS,
    maxAge: 0,
  });
  return response;
}
