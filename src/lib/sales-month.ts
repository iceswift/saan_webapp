const BANGKOK_OFFSET_MS = 7 * 60 * 60 * 1000;

export function salesMonth(value: string | undefined, now = new Date()) {
  const current = new Date(now.getTime() + BANGKOK_OFFSET_MS).toISOString().slice(0, 7);
  const month = value && /^20\d{2}-(0[1-9]|1[0-2])$/.test(value) && value <= current ? value : current;
  const year = Number(month.slice(0, 4));
  const index = Number(month.slice(5)) - 1;
  const start = Date.UTC(year, index, 1);
  const end = Date.UTC(year, index + 1, 1);
  const previous = new Date(Date.UTC(year, index - 1, 1)).toISOString().slice(0, 7);
  const next = new Date(end).toISOString().slice(0, 7);
  return {
    month,
    start: new Date(start - BANGKOK_OFFSET_MS),
    end: new Date(end - BANGKOK_OFFSET_MS),
    previous: previous >= "2000-01" ? previous : null,
    next: month < current ? next : null,
  };
}
