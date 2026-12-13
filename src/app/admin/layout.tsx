import Link from "next/link";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-4xl p-6">
      <nav
        aria-label="Administração"
        className="mb-8 flex gap-4 border-b border-zinc-800 pb-4"
      >
        <Link href="/admin/servicos" className="text-zinc-300 hover:text-white">
          Serviços
        </Link>
        <span className="text-zinc-600">Profissionais (em breve)</span>
      </nav>
      {children}
    </div>
  );
}
