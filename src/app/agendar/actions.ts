"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAvailableSlots } from "@/lib/availability";
import { bookingSchema } from "@/lib/schemas";
import { requireUser } from "@/lib/session";
import { localMinuteToDate } from "@/lib/slots";
import { db } from "@/prisma/db";

const CANCEL_LIMIT_HOURS = 2;

export async function bookAppointment(formData: FormData): Promise<void> {
  const session = await requireUser();
  const parsed = bookingSchema.safeParse({
    serviceId: formData.get("serviceId"),
    professionalId: formData.get("professionalId"),
    date: formData.get("date"),
    startMinute: formData.get("startMinute"),
  });
  if (!parsed.success) redirect("/agendar?erro=dados");

  const { serviceId, professionalId, date, startMinute } = parsed.data;
  const back = `/agendar?servico=${serviceId}&profissional=${professionalId}&data=${date}`;
  const availability = await getAvailableSlots({
    professionalId,
    serviceId,
    date,
  });
  if (!availability || !availability.slots.includes(startMinute)) {
    redirect(`${back}&erro=indisponivel`);
  }

  const startsAt = localMinuteToDate(date, startMinute);
  const endsAt = new Date(
    startsAt.getTime() + availability.durationMinutes * 60_000,
  );

  try {
    await db.orm.public.Appointment.create({
      professionalId,
      serviceId,
      clientId: session.user.id,
      startsAt,
      endsAt,
    });
  } catch (error) {
    const latestAvailability = await getAvailableSlots({
      professionalId,
      serviceId,
      date,
    });
    if (!latestAvailability?.slots.includes(startMinute)) {
      redirect(`${back}&erro=indisponivel`);
    }
    throw error;
  }

  revalidatePath("/minhas-consultas");
  redirect("/minhas-consultas");
}

export async function cancelAppointment(appointmentId: number): Promise<void> {
  const session = await requireUser();
  if (!Number.isInteger(appointmentId) || appointmentId <= 0) return;

  const appointment = await db.orm.public.Appointment
    .where({
      id: appointmentId,
      clientId: session.user.id,
      status: "scheduled",
    })
    .first();
  if (!appointment) return;

  const hoursLeft =
    (appointment.startsAt.getTime() - Date.now()) / 3_600_000;
  if (hoursLeft < CANCEL_LIMIT_HOURS) {
    redirect("/minhas-consultas?erro=prazo");
  }

  await db.orm.public.Appointment
    .where({
      id: appointmentId,
      clientId: session.user.id,
      status: "scheduled",
    })
    .updateFirst({ status: "cancelled" });

  revalidatePath("/minhas-consultas");
}
