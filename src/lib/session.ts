import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "@/lib/auth";

export const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers() }),
);

export async function requireAdmin() {
  const session = await getSession();
  if (!session) redirect("/entrar");
  if (session.user.role !== "admin") redirect("/");
  return session;
}

export async function requireUser() {
  const session = await getSession();
  if (!session) redirect("/entrar");
  return session;
}
