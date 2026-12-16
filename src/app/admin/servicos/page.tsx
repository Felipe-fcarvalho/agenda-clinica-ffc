import Link from "next/link";
import { Suspense } from "react";
import { getClinic } from "@/lib/clinic";
import { db } from "@/prisma/db";
import { deactivateService } from "./actions";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/session";

const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

async function ServiceList() {
  await requireAdmin();
  await connection();

  const clinic = await getClinic();
  const services = await db.orm.public.Service.where({
    clinicId: clinic.id,
    active: true,
  })
    .orderBy((s) => s.name.asc())
    .all();

  if (services.length === 0) return <p>Nenhum serviço cadastrado.</p>;

  return (
    <ul className="space-y-3">
      {services.map((s) => (
        <li
          key={s.id}
          className="flex items-center justify-between rounded-lg bg-zinc-900 p-4"
        >
          <div>
            <p className="font-semibold">{s.name}</p>
            <p className="text-sm text-zinc-400">
              {s.durationMinutes} min
              {s.priceCents !== null && ` · ${brl.format(s.priceCents / 100)}`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link href={`/admin/servicos/${s.id}/editar`} className="underline">
              Editar
            </Link>
            <form action={deactivateService.bind(null, s.id)}>
              <button
                type="submit"
                className="cursor-pointer text-red-400 underline"
              >
                Desativar
              </button>
            </form>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function ServicesPage() {
  return (
    <main>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Serviços</h1>
        <Link
          href="/admin/servicos/novo"
          className="rounded-lg bg-zinc-700 px-4 py-2 hover:bg-zinc-600"
        >
          Novo serviço
        </Link>
      </div>
      <Suspense fallback={<p>Carregando...</p>}>
        <ServiceList />
      </Suspense>
    </main>
  );
}
