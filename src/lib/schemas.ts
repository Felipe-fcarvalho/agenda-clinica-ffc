import { z } from "zod";

export const serviceSchema = z.object({
  name: z
    .string({ error: "Informe o nome do serviço" })
    .trim()
    .min(2, "O nome precisa ter ao menos 2 caracteres")
    .max(80, "Use no máximo 80 caracteres"),
  durationMinutes: z
    .number({ error: "Informe a duração em minutos" })
    .int("Use um número inteiro")
    .min(5, "A duração mínima é de 5 minutos")
    .max(480, "A duração máxima é de 8 horas"),
  priceReais: z
    .number({ error: "Informe um valor válido" })
    .min(0, "O valor não pode ser negativo")
    .max(100000, "Valor muito alto")
    .nullable(),
});

export type ServiceInput = z.infer<typeof serviceSchema>;

export type ActionResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export function toFieldErrors(
  issues: { path: PropertyKey[]; message: string }[],
) {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const key = issue.path.map(String).join(".");
    if (key && !(key in errors)) errors[key] = issue.message;
  }
  return errors;
}
