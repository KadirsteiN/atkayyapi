import { redirect } from "next/navigation";
import { isAuthenticatedServer } from "@/lib/auth";
import { getContent, getStorageMode } from "@/lib/content";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isAuthenticatedServer();
  if (!authenticated) {
    redirect("/admin/login");
  }

  const content = await getContent();
  const storageMode = getStorageMode();

  return <AdminDashboard initialContent={content} storageMode={storageMode} />;
}
