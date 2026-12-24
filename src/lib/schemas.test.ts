import {
  bookingSchema,
  serviceSchema,
  signUpSchema,
  workingHoursSchema,
} from "./schemas";

describe("serviceSchema", () => {
  const valid = { name: "Consulta", durationMinutes: 30, priceReais: 150 };

  it("aceita um serviço válido", () => {
    expect(serviceSchema.safeParse(valid).success).toBe(true);
  });

  it("aceita o preço vazio", () => {
    expect(
      serviceSchema.safeParse({ ...valid, priceReais: null }).success,
    ).toBe(true);
  });

  it("remove os espaços do nome", () => {
    const result = serviceSchema.safeParse({ ...valid, name: "  Retorno  " });
    expect(result.success && result.data.name).toBe("Retorno");
  });

  it("recusa nome curto", () => {
    expect(serviceSchema.safeParse({ ...valid, name: "A" }).success).toBe(
      false,
    );
  });

  it.each([4, 481, 30.5])("recusa a duração %s", (durationMinutes) => {
    expect(serviceSchema.safeParse({ ...valid, durationMinutes }).success).toBe(
      false,
    );
  });

  it("recusa preço negativo", () => {
    expect(serviceSchema.safeParse({ ...valid, priceReais: -1 }).success).toBe(
      false,
    );
  });
});

describe("workingHoursSchema", () => {
  const valid = { weekday: "1", start: "09:00", end: "12:00" };

  it("aceita uma faixa válida e converte o dia para número", () => {
    const result = workingHoursSchema.safeParse(valid);
    expect(result.success && result.data.weekday).toBe(1);
  });

  it("recusa término antes do início", () => {
    expect(
      workingHoursSchema.safeParse({ ...valid, start: "12:00", end: "09:00" })
        .success,
    ).toBe(false);
  });

  it("recusa término igual ao início", () => {
    expect(
      workingHoursSchema.safeParse({ ...valid, end: "09:00" }).success,
    ).toBe(false);
  });

  it.each(["9:00", "25:00", "12:60", ""])("recusa o horário %s", (start) => {
    expect(workingHoursSchema.safeParse({ ...valid, start }).success).toBe(
      false,
    );
  });

  it.each(["7", "-1"])("recusa o dia %s", (weekday) => {
    expect(workingHoursSchema.safeParse({ ...valid, weekday }).success).toBe(
      false,
    );
  });
});

describe("signUpSchema", () => {
  const valid = {
    name: "Maria Silva",
    email: "maria@exemplo.com",
    password: "senha-segura-1",
    confirmPassword: "senha-segura-1",
  };

  it("aceita um cadastro válido", () => {
    expect(signUpSchema.safeParse(valid).success).toBe(true);
  });

  it("recusa senha curta", () => {
    expect(
      signUpSchema.safeParse({
        ...valid,
        password: "curta",
        confirmPassword: "curta",
      }).success,
    ).toBe(false);
  });

  it("recusa senhas diferentes", () => {
    expect(
      signUpSchema.safeParse({ ...valid, confirmPassword: "outra-senha-1" })
        .success,
    ).toBe(false);
  });

  it("recusa e-mail inválido", () => {
    expect(signUpSchema.safeParse({ ...valid, email: "maria@" }).success).toBe(
      false,
    );
  });
});

describe("bookingSchema", () => {
  const valid = {
    serviceId: "1",
    professionalId: "2",
    date: "2026-12-21",
    startMinute: "540",
  };

  it("aceita e converte os números", () => {
    const result = bookingSchema.safeParse(valid);
    expect(result.success && result.data.startMinute).toBe(540);
  });

  it("recusa data inexistente", () => {
    expect(
      bookingSchema.safeParse({ ...valid, date: "2026-02-30" }).success,
    ).toBe(false);
  });

  it.each(["-1", "1440", "abc"])("recusa o minuto %s", (startMinute) => {
    expect(
      bookingSchema.safeParse({ ...valid, startMinute }).success,
    ).toBe(false);
  });
});
