"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import {
  serviceSchema,
  type ActionResult,
  type ServiceInput,
} from "@/lib/schemas";

type Props = {
  action: (input: ServiceInput) => Promise<ActionResult>;
  submitLabel: string;
  defaultValues?: ServiceInput;
};

const inputClass = "w-full rounded-lg bg-zinc-900 px-4 py-2";

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1 text-sm text-red-400"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export function ServiceForm({ action, submitLabel, defaultValues }: Props) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ServiceInput>({
    resolver: zodResolver(serviceSchema),
    defaultValues: defaultValues ?? {
      name: "",
      durationMinutes: 30,
      priceReais: null,
    },
  });

  async function onSubmit(values: ServiceInput) {
    setServerError(null);
    const result = await action(values);

    if (!result.ok) {
      setServerError(result.error);
      for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
        setError(field as keyof ServiceInput, { message });
      }
      return;
    }

    router.push("/admin/servicos");
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="max-w-md space-y-5"
    >
      <Field id="name" label="Nome do serviço" error={errors.name?.message}>
        <input
          id="name"
          type="text"
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "name-error" : undefined}
          className={inputClass}
          {...register("name")}
        />
      </Field>

      <Field
        id="durationMinutes"
        label="Duração (minutos)"
        error={errors.durationMinutes?.message}
      >
        <input
          id="durationMinutes"
          type="number"
          inputMode="numeric"
          aria-invalid={!!errors.durationMinutes}
          aria-describedby={
            errors.durationMinutes ? "durationMinutes-error" : undefined
          }
          className={inputClass}
          {...register("durationMinutes", { valueAsNumber: true })}
        />
      </Field>

      <Field
        id="priceReais"
        label="Valor (R$, opcional)"
        error={errors.priceReais?.message}
      >
        <input
          id="priceReais"
          type="number"
          step="0.01"
          min="0"
          inputMode="decimal"
          aria-invalid={!!errors.priceReais}
          aria-describedby={errors.priceReais ? "priceReais-error" : undefined}
          className={inputClass}
          {...register("priceReais", {
            setValueAs: (v) => (v === "" || v == null ? null : Number(v)),
          })}
        />
      </Field>

      {serverError && (
        <p role="alert" className="text-sm text-red-400">
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="cursor-pointer rounded-lg bg-zinc-700 px-5 py-2 font-semibold hover:bg-zinc-600 disabled:opacity-50"
      >
        {isSubmitting ? "Salvando..." : submitLabel}
      </button>
    </form>
  );
}
