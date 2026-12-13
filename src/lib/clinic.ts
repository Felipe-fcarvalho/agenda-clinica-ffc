import "server-only";
import { db } from "@/prisma/db";

export async function getClinic() {
  const clinic = await db.orm.public.Clinic.where({
    slug: "clinica-exemplo"
  }).first();
  if (!clinic) throw new Error("Clínica não encontrada. Rode o seed.");
  return clinic;
}
