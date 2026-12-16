import { SignUpForm } from "@/components/auth/SignUpForm";

export default function CadastrarPage() {
  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="mb-6 text-3xl font-bold">Criar conta</h1>
      <SignUpForm />
    </main>
  );
}
