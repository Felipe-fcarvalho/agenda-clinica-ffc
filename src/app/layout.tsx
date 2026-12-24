import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { UserMenu } from "@/components/auth/UserMenu";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Agenda Clínica",
  description: "Agendamento e gestão da clínica",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header className="border-b border-zinc-800">
          <nav
            aria-label="Navegação principal"
            className="mx-auto flex max-w-5xl items-center gap-5 p-4"
          >
            <Link href="/agendar" className="font-semibold hover:text-zinc-300">
              Agendar
            </Link>
            <Link
              href="/minhas-consultas"
              className="hover:text-zinc-300"
            >
              Minhas consultas
            </Link>
            <div className="ml-auto">
              <UserMenu />
            </div>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
