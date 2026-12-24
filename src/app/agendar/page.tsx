import { Suspense } from "react";
import { BookingFlow } from "@/components/booking/BookingFlow";

type Props = {
  searchParams: Promise<{
    servico?: string;
    profissional?: string;
    data?: string;
    erro?: string;
  }>;
};

export default function AgendarPage({ searchParams }: Props) {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="mb-6 text-3xl font-bold">Agendar consulta</h1>
      <Suspense fallback={<p>Carregando...</p>}>
        <BookingFlow searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
