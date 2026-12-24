import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { isAuthenticatedRequest } from "@/lib/auth";
import { getContent, saveContent } from "@/lib/content";
import { validateSiteContent } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const content = await getContent();
    return NextResponse.json(content, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Content GET error:", error);
    return NextResponse.json(
      { error: "İçerik okunamadı" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const authenticated = await isAuthenticatedRequest(request);
  if (!authenticated) {
    return NextResponse.json({ error: "Yetkisiz erişim" }, { status: 401 });
  }

  try {
    const raw = (await request.json()) as unknown;
    const validated = validateSiteContent(raw);
    const saved = await saveContent(validated);

    revalidatePath("/");
    revalidatePath("/admin");

    return NextResponse.json({ ok: true, content: saved });
  } catch (error) {
    const message = error instanceof Error ? error.message : "İçerik kaydedilemedi";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
