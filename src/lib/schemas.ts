import { z } from "zod";
import { timeToMinutes } from "./time";
import { isValidDateString } from "./slots";

const timeField = (label: string) =>
  z
    .string({ error: `Informe o horário ${label}` })
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use o formato HH:MM");

// Aqui os dados vêm de um FormData (tudo é texto), por isso o coerce no dia
export const workingHoursSchema = z
  .object({
    weekday: z.coerce
      .number()
      .int()
      .min(0, "Dia inválido")
      .max(6, "Dia inválido"),
    start: timeField("inicial"),
    end: timeField("final"),
  })
  .refine((d) => timeToMinutes(d.start) < timeToMinutes(d.end), {
    message: "O término precisa ser depois do início",
    path: ["end"],
  });

export const bookingSchema = z.object({
  serviceId: z.coerce.number().int().positive(),
  professionalId: z.coerce.number().int().positive(),
  date: z.string().refine(isValidDateString, "Data inválida"),
  startMinute: z.coerce.number().int().min(0).max(1439),
});

export type WorkingHoursState = {
  ok?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
};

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

export const signInSchema = z.object({
  email: z
    .string({ error: "Informe o e-mail" })
    .trim()
    .email("E-mail inválido"),
  password: z.string({ error: "Informe a senha" }).min(1, "Informe a senha"),
});

export const signUpSchema = z
  .object({
    name: z
      .string({ error: "Informe o nome" })
      .trim()
      .min(2, "O nome precisa ter ao menos 2 caracteres")
      .max(80, "Use no máximo 80 caracteres"),
    email: z
      .string({ error: "Informe o e-mail" })
      .trim()
      .email("E-mail inválido"),
    password: z
      .string({ error: "Informe a senha" })
      .min(8, "A senha precisa ter ao menos 8 caracteres")
      .max(128, "Use no máximo 128 caracteres"),
    confirmPassword: z.string({ error: "Confirme a senha" }),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "As senhas não conferem",
    path: ["confirmPassword"],
  });

export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
