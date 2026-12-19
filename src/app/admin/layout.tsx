import { UserMenu } from "@/components/auth/UserMenu";
import { requireAdmin } from "@/lib/session";
import Link from "next/link";

export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();

  return (
    <div className="mx-auto max-w-4xl p-6">
      <nav
        aria-label="Administração"
        className="mb-8 flex gap-4 border-b border-zinc-800 pb-4"
      >
        <Link href="/admin/servicos" className="text-zinc-300 hover:text-white">
          Serviços
        </Link>
        <Link
          href="/admin/profissionais"
          className="text-zinc-300 hover:text-white"
        >
          Profissionais
        </Link>
        <div className="ml-auto">
          <UserMenu />
        </div>
      </nav>
      {children}
    </div>
  );
}
