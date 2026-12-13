import { serviceSchema } from "./schemas";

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
