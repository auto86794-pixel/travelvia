export function reason(
  mode: number,
  target: number,
  price: number,
  baseline: number | null,
  last: number | null,
) {
  if (
    ![1, 2].includes(mode) ||
    !Number.isSafeInteger(price) ||
    price <= 0 ||
    price === last
  )
    return null;
  if (price <= target && (last === null || price < last)) return "target";
  if (
    mode === 2 &&
    baseline !== null &&
    price < baseline &&
    (last === null || price < last)
  )
    return "drop";
  return null;
}
