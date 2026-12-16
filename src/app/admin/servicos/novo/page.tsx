import { ServiceForm } from "@/components/admin/ServiceForm";
import { createService } from "../actions";
import { Suspense } from "react";
import { RequireAdmin } from "@/components/admin/RequireAdmin";

export default function NewServicePage() {
  return (
    <main>
      <Suspense>
        <RequireAdmin/>
      </Suspense>
      <h1 className="mb-6 text-3xl font-bold">Novo serviço</h1>
      <ServiceForm action={createService} submitLabel="Criar serviço" />
    </main>
  );
}
