import { requireAdmin } from "@/lib/session";

export async function RequireAdmin() {
  await requireAdmin();
  return null;
}