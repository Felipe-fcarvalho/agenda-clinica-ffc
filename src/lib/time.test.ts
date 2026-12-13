import { formatMinutes, overlaps, timeToMinutes } from "./time";

describe("time", () => {
  it("converte HH:MM em minutos", () => {
    expect(timeToMinutes("00:00")).toBe(0);
    expect(timeToMinutes("09:30")).toBe(570);
    expect(timeToMinutes("23:59")).toBe(1439);
  });

  it("formata minutos como HH:MM", () => {
    expect(formatMinutes(0)).toBe("00:00");
    expect(formatMinutes(570)).toBe("09:30");
  });

  describe("overlaps", () => {
    const morning = { start: 540, end: 720 }; // 09:00-12:00

    it("detecta faixas que se cruzam", () => {
      expect(overlaps(morning, { start: 600, end: 780 })).toBe(true);
    });

    it("detecta uma faixa contida em outra", () => {
      expect(overlaps(morning, { start: 600, end: 660 })).toBe(true);
    });

    it("permite faixas que apenas se encostam", () => {
      expect(overlaps(morning, { start: 720, end: 840 })).toBe(false);
    });

    it("aceita faixas separadas", () => {
      expect(overlaps(morning, { start: 840, end: 1080 })).toBe(false);
    });
  });
});
