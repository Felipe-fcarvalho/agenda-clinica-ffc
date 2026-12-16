import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getClinic } from "@/lib/clinic";
import { db } from "@/prisma/db";
import { requireAdmin } from "@/lib/session";

async function ProfessionalList() {
  await requireAdmin();
  await connection();

  const clinic = await getClinic();
  const professionals = await db.orm.public.Professional.where({
    clinicId: clinic.id,
    active: true,
  })
    .orderBy((p) => p.name.asc())
    .all();

  if (professionals.length === 0) return <p>Nenhum profissional cadastrado.</p>;

  return (
    <ul className="space-y-3">
      {professionals.map((p) => (
        <li
          key={p.id}
          className="flex items-center justify-between rounded-lg bg-zinc-900 p-4"
        >
          <div>
            <p className="font-semibold">{p.name}</p>
            {p.specialty && (
              <p className="text-sm text-zinc-400">{p.specialty}</p>
            )}
          </div>
          <Link href={`/admin/profissionais/${p.id}`} className="underline">
            Serviços e horários
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function ProfessionalsPage() {
  return (
    <main>
      <h1 className="mb-6 text-3xl font-bold">Profissionais</h1>
      <Suspense fallback={<p>Carregando...</p>}>
        <ProfessionalList />
      </Suspense>
    </main>
  );
}
