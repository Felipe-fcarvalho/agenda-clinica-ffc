"use client";

import { useActionState } from "react";
import type { WorkingHoursState } from "@/lib/schemas";
import { WEEKDAYS } from "@/lib/time";

type Props = {
  action: (
    previous: WorkingHoursState,
    formData: FormData,
  ) => Promise<WorkingHoursState>;
};

const fieldClass = "rounded-lg bg-zinc-900 px-3 py-2";
const DISPLAY_ORDER = [1, 2, 3, 4, 5, 6, 0]; // segunda a domingo

export function WorkingHoursForm({ action }: Props) {
  const [state, formAction, pending] = useActionState(
    action,
    {} as WorkingHoursState,
  );

  return (
    <form action={formAction} className="space-y-3">
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="weekday" className="mb-1 block text-sm font-medium">
            Dia
          </label>
          <select
            id="weekday"
            name="weekday"
            defaultValue="1"
            className={fieldClass}
          >
            {DISPLAY_ORDER.map((day) => (
              <option key={day} value={day}>
                {WEEKDAYS[day]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="start" className="mb-1 block text-sm font-medium">
            Início
          </label>
          <input
            id="start"
            name="start"
            type="time"
            defaultValue="09:00"
            required
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="end" className="mb-1 block text-sm font-medium">
            Término
          </label>
          <input
            id="end"
            name="end"
            type="time"
            defaultValue="12:00"
            required
            className={fieldClass}
          />
        </div>

        <button
          type="submit"
          disabled={pending}
          className="cursor-pointer rounded-lg bg-zinc-700 px-5 py-2 font-semibold hover:bg-zinc-600 disabled:opacity-50"
        >
          {pending ? "Adicionando..." : "Adicionar faixa"}
        </button>
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-red-400">
          {state.error}
        </p>
      )}
      {Object.entries(state.fieldErrors ?? {}).map(([field, message]) => (
        <p key={field} role="alert" className="text-sm text-red-400">
          {message}
        </p>
      ))}
    </form>
  );
}
