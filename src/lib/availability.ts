import "server-only";
import { getClinic } from "@/lib/clinic";
import {
  addDays,
  generateSlots,
  isValidDateString,
  localMinuteToDate,
  minutesSinceLocalMidnight,
  todayString,
  weekdayOf,
} from "@/lib/slots";
import { db } from "@/prisma/db";

export const SLOT_STEP_MINUTES = 30;
export const MIN_NOTICE_MINUTES = 60;
export const MAX_DAYS_AHEAD = 60;

type AvailabilityQuery = {
  professionalId: number;
  serviceId: number;
  date: string;
};

export async function getAvailableSlots({
  professionalId,
  serviceId,
  date,
}: AvailabilityQuery) {
  if (!isValidDateString(date)) return null;

  const now = new Date();
  const today = todayString(now);
  if (date < today || date > addDays(today, MAX_DAYS_AHEAD)) return null;

  const clinic = await getClinic();
  const [service, professional] = await Promise.all([
    db.orm.public.Service.where({
      id: serviceId,
      clinicId: clinic.id,
      active: true,
    }).first(),
    db.orm.public.Professional.where({
      id: professionalId,
      clinicId: clinic.id,
      active: true,
    }).first(),
  ]);
  if (!service || !professional) return null;

  const link = await db.orm.public.ProfessionalService.where({
    professionalId,
    serviceId,
  }).first();
  if (!link) return null;

  const hours = await db.orm.public.WorkingHours.where({
    professionalId,
    weekday: weekdayOf(date),
  }).all();
  const working = hours.map((hour) => ({
    start: hour.startMinute,
    end: hour.endMinute,
  }));

  const dayStart = localMinuteToDate(date, 0);
  const dayEnd = localMinuteToDate(date, 24 * 60);
  const booked = await db.orm.public.Appointment
    .where({ professionalId, status: "scheduled" })
    .where((appointment) => appointment.startsAt.lt(dayEnd))
    .where((appointment) => appointment.endsAt.gt(dayStart))
    .all();
  const busy = booked.map((appointment) => ({
    start: minutesSinceLocalMidnight(appointment.startsAt, date),
    end: minutesSinceLocalMidnight(appointment.endsAt, date),
  }));

  const earliestMinute =
    date === today
      ? Math.ceil(
          (now.getTime() - dayStart.getTime()) / 60_000 +
            MIN_NOTICE_MINUTES,
        )
      : 0;

  return {
    durationMinutes: service.durationMinutes,
    slots: generateSlots({
      working,
      busy,
      durationMinutes: service.durationMinutes,
      stepMinutes: SLOT_STEP_MINUTES,
      earliestMinute,
    }),
  };
}
