export const parsePositiveInteger = (value: string | null): number | null => {
  if (value === null || !/^[1-9]\d*$/.test(value)) return null;

  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
};

export const parseIntegerList = (raw: string, max = Number.MAX_SAFE_INTEGER) => {
  const values = raw
    .split(",")
    .map(parsePositiveInteger)
    .filter((value): value is number => value !== null && value <= max);

  return [...new Set(values)];
};

export const updateQuestionSearchParams = (
  current: URLSearchParams,
  changes: Record<string, string>,
) => {
  const next = new URLSearchParams(current);
  for (const [name, value] of Object.entries(changes)) {
    if (value === "") next.delete(name);
    else next.set(name, value);
  }
  return next;
};
