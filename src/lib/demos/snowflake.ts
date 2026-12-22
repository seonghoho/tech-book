// 글 frontend-troubleshooting/snowflake-id-number-precision 의 계산.
export function inspectId(id: string) {
  if (!/^[1-9]\d{0,29}$/.test(id)) return null;
  const asNumber = Number(id);
  const exact = BigInt(asNumber);
  const original = BigInt(id);
  // 앞뒤 ID 중 Number로 바꾸면 같은 값이 되는 것의 개수
  let collisions = 0;
  for (let offset = -500; offset <= 500; offset += 1) {
    if (offset !== 0 && Number(original + BigInt(offset)) === asNumber) collisions += 1;
  }
  return {
    display: BigInt(asNumber) > BigInt(1e20) ? asNumber.toExponential() : String(asNumber),
    exact: exact.toString(),
    drift: (exact - original).toString(),
    safe: Number.isSafeInteger(asNumber),
    roundTrips: exact === original,
    collisions,
  };
}
