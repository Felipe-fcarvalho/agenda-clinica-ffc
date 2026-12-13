"use server";

import { revalidatePath } from "next/cache";
import { getClinic } from "@/lib/clinic";
import {
  toFieldErrors,
  workingHoursSchema,
  type WorkingHoursState,
} from "@/lib/schemas";
import { overlaps, timeToMinutes } from "@/lib/time";
import { db } from "@/prisma/db";

async function findProfessional(professionalId: number) {
  const clinic = await getClinic();
  const professional = await db.orm.public.Professional.where({
    id: professionalId,
    clinicId: clinic.id,
  }).first();
  return { clinic, professional };
}

export async function addWorkingHours(
  professionalId: number,
  _previous: WorkingHoursState,
  formData: FormData,
): Promise<WorkingHoursState> {
  // TODO (marco 3): exigir login de administrador aqui
  const parsed = workingHoursSchema.safeParse({
    weekday: formData.get("weekday"),
    start: formData.get("start"),
    end: formData.get("end"),
  });
  if (!parsed.success) {
    return {
      error: "Corrija os campos destacados.",
      fieldErrors: toFieldErrors(parsed.error.issues),
    };
  }

  const { professional } = await findProfessional(professionalId);
  if (!professional) return { error: "Profissional não encontrado." };

  const { weekday, start, end } = parsed.data;
  const range = { start: timeToMinutes(start), end: timeToMinutes(end) };

  const sameDay = await db.orm.public.WorkingHours.where({
    professionalId,
    weekday,
  }).all();
  const conflict = sameDay.some((w) =>
    overlaps(range, { start: w.startMinute, end: w.endMinute }),
  );
  if (conflict) {
    return { error: "Essa faixa se sobrepõe a outra já cadastrada nesse dia." };
  }

  await db.orm.public.WorkingHours.create({
    professionalId,
    weekday,
    startMinute: range.start,
    endMinute: range.end,
  });

  revalidatePath(`/admin/profissionais/${professionalId}`);
  return { ok: true };
}

export async function removeWorkingHours(
  professionalId: number,
  workingHoursId: number,
): Promise<void> {
  // TODO (marco 3): exigir login de administrador aqui
  const { professional } = await findProfessional(professionalId);
  if (!professional) return;

  await db.orm.public.WorkingHours.where({
    id: workingHoursId,
    professionalId,
  }).deleteAll();

  revalidatePath(`/admin/profissionais/${professionalId}`);
}

export async function saveProfessionalServices(
  professionalId: number,
  formData: FormData,
): Promise<void> {
  // TODO (marco 3): exigir login de administrador aqui
  const { clinic, professional } = await findProfessional(professionalId);
  if (!professional) return;

  // Só aceita ids de serviços ativos desta clínica, nunca o que veio cru do formulário
  const requested = new Set(formData.getAll("serviceId").map(Number));
  const available = await db.orm.public.Service.where({
    clinicId: clinic.id,
    active: true,
  }).all();
  const serviceIds = available
    .map((s) => s.id)
    .filter((id) => requested.has(id));

  await db.transaction(async (tx) => {
    await tx.orm.public.ProfessionalService.where({
      professionalId,
    }).deleteAll();
    if (serviceIds.length > 0) {
      await tx.orm.public.ProfessionalService.createAll(
        serviceIds.map((serviceId) => ({ professionalId, serviceId })),
      );
    }
  });

  revalidatePath(`/admin/profissionais/${professionalId}`);
}
