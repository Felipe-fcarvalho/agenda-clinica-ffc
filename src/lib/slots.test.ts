import {
  generateSlots,
  isValidDateString,
  localMinuteToDate,
  addDays,
  minutesSinceLocalMidnight,
  todayString,
  weekdayOf,
} from "./slots";

describe("generateSlots", () => {
  const working = [
    { start: 540, end: 720 },
    { start: 840, end: 1080 },
  ];

  it("oferece todos os horários quando a agenda está vazia", () => {
    const slots = generateSlots({ working, busy: [], durationMinutes: 30 });
    expect(slots).toHaveLength(14);
    expect(slots[0]).toBe(540);
    expect(slots.at(-1)).toBe(1050);
  });

  it("não oferece o horário já ocupado", () => {
    const slots = generateSlots({
      working,
      busy: [{ start: 600, end: 630 }],
      durationMinutes: 30,
    });
    expect(slots).not.toContain(600);
    expect(slots).toContain(570);
    expect(slots).toContain(630);
  });

  it("não oferece início que invada uma consulta vizinha", () => {
    const slots = generateSlots({
      working,
      busy: [{ start: 600, end: 630 }],
      durationMinutes: 60,
    });
    expect(slots).toContain(540);
    expect(slots).not.toContain(570);
    expect(slots).not.toContain(600);
  });

  it("só oferece horários em que o serviço termina dentro do expediente", () => {
    const slots = generateSlots({
      working: [{ start: 540, end: 720 }],
      busy: [],
      durationMinutes: 45,
    });
    expect(slots).toEqual([540, 570, 600, 630, 660]);
  });

  it("ignora horários anteriores ao mais cedo permitido", () => {
    const slots = generateSlots({
      working,
      busy: [],
      durationMinutes: 30,
      earliestMinute: 600,
    });
    expect(slots[0]).toBe(600);
  });

  it("devolve vazio sem expediente", () => {
    expect(
      generateSlots({ working: [], busy: [], durationMinutes: 30 }),
    ).toEqual([]);
  });

  it("recusa passo inválido para evitar loop sem fim", () => {
    expect(() =>
      generateSlots({
        working,
        busy: [],
        durationMinutes: 30,
        stepMinutes: 0,
      }),
    ).toThrow(RangeError);
  });
});

describe("datas", () => {
  it("valida o formato e a existência da data", () => {
    expect(isValidDateString("2026-12-21")).toBe(true);
    expect(isValidDateString("2026-02-30")).toBe(false);
    expect(isValidDateString("21/12/2026")).toBe(false);
  });

  it("calcula o dia da semana", () => {
    expect(weekdayOf("2026-12-20")).toBe(0);
    expect(weekdayOf("2026-12-21")).toBe(1);
    expect(weekdayOf("2026-12-19")).toBe(6);
  });

  it("converte minutos locais em um instante UTC", () => {
    expect(localMinuteToDate("2026-12-21", 540).toISOString()).toBe(
      "2026-12-21T12:00:00.000Z",
    );
  });
});

describe("datas relativas", () => {
  it("calcula 'hoje' no fuso de São Paulo", () => {
    expect(todayString(new Date("2026-12-21T01:00:00Z"))).toBe("2026-12-20");
    expect(todayString(new Date("2026-12-21T03:00:00Z"))).toBe("2026-12-21");
  });

  it("soma dias, inclusive virando o ano", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
  });

  it("calcula os minutos desde a meia-noite local", () => {
    expect(
      minutesSinceLocalMidnight(
        new Date("2026-12-21T12:30:00Z"),
        "2026-12-21",
      ),
    ).toBe(570);
  });
});
