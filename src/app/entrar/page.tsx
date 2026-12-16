import { SignInForm } from "@/components/auth/SignInForm";

export default function EntrarPage() {
  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="mb-6 text-3xl font-bold">Entrar</h1>
      <SignInForm />
    </main>
  );
}
