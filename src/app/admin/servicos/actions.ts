"use server";

import { revalidatePath } from "next/cache";
import { getClinic } from "@/lib/clinic";
import {
  serviceSchema,
  toFieldErrors,
  type ActionResult,
  type ServiceInput,
} from "@/lib/schemas";
import { db } from "@/prisma/db";
import { requireAdmin } from "@/lib/session";

function toCents(priceReais: number | null) {
  return priceReais === null ? null : Math.round(priceReais * 100);
}

export async function createService(
  input: ServiceInput,
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = serviceSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Corrija os campos destacados.",
      fieldErrors: toFieldErrors(parsed.error.issues),
    };
  }

  const clinic = await getClinic();
  const { name, durationMinutes, priceReais } = parsed.data;

  await db.orm.public.Service.create({
    clinicId: clinic.id,
    name,
    durationMinutes,
    priceCents: toCents(priceReais),
  });

  revalidatePath("/admin/servicos");
  return { ok: true };
}

export async function updateService(
  id: number,
  input: ServiceInput,
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = serviceSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Corrija os campos destacados.",
      fieldErrors: toFieldErrors(parsed.error.issues),
    };
  }

  const clinic = await getClinic();
  const { name, durationMinutes, priceReais } = parsed.data;

  const updated = await db.orm.public.Service.where({
    id,
    clinicId: clinic.id,
  }).updateFirst({ name, durationMinutes, priceCents: toCents(priceReais) });

  if (!updated) return { ok: false, error: "Serviço não encontrado." };

  revalidatePath("/admin/servicos");
  return { ok: true };
}

export async function deactivateService(id: number): Promise<void> {
  await requireAdmin();
  const clinic = await getClinic();
  await db.orm.public.Service.where({ id, clinicId: clinic.id }).updateFirst({
    active: false,
  });

  revalidatePath("/admin/servicos");
}
