import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ServiceForm } from "@/components/admin/ServiceForm";
import { getClinic } from "@/lib/clinic";
import { db } from "@/prisma/db";
import { updateService } from "../../actions";
import { requireAdmin } from "@/lib/session";

async function EditServiceForm({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const serviceId = Number(id);
  if (!Number.isInteger(serviceId)) notFound();

  const clinic = await getClinic();
  const service = await db.orm.public.Service.where({
    id: serviceId,
    clinicId: clinic.id,
  }).first();
  if (!service || !service.active) notFound();

  return (
    <ServiceForm
      action={updateService.bind(null, service.id)}
      submitLabel="Salvar alterações"
      defaultValues={{
        name: service.name,
        durationMinutes: service.durationMinutes,
        priceReais:
          service.priceCents === null ? null : service.priceCents / 100,
      }}
    />
  );
}

export default function EditServicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main>
      <h1 className="mb-6 text-3xl font-bold">Editar serviço</h1>
      <Suspense fallback={<p>Carregando...</p>}>
        <EditServiceForm params={params} />
      </Suspense>
    </main>
  );
}
