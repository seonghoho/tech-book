// 한국어 금액 찾기. 글 frontend-troubleshooting/korean-money-regex 의 세 단계를 그대로 옮겼다.
export type MoneyMatch = { text: string; index: number; value: number };

const UNIT: Record<string, number> = {
  "": 1,
  십: 10,
  백: 100,
  천: 1_000,
  만: 10_000,
  억: 100_000_000,
  조: 1_000_000_000_000,
};

const FIRST_RE = /(\d[\d,]*(?:\.\d+)?)\s*(천|만|억)?\s*원/g;
const JOINED_RE = /(?:\d[\d,]*(?:\.\d+)?\s*(?:억|만)\s*)*\d[\d,]*(?:\.\d+)?\s*(?:천|만|억)?\s*원/g;
const PART_RE = /(\d[\d,]*(?:\.\d+)?)\s*(천|만|억)?/g;

// 만·억 앞에 "3천", "2천5백"처럼 작은 단위 묶음이 오는 표기까지 받는다.
const NUM = String.raw`\d[\d,]*(?:\.\d+)?`;
const GROUP = `(?:(?:${NUM}\\s*[천백십]\\s*)+(?:${NUM})?|${NUM})`;
const NESTED_RE = new RegExp(`(?:${GROUP}\\s*[조억만]\\s*)*${GROUP}\\s*[조억만]?\\s*원`, "g");
const NESTED_GROUP_RE = new RegExp(`(${GROUP})\\s*([조억만])?`, "g");
const SMALL_PART_RE = new RegExp(`(${NUM})\\s*([천백십])?`, "g");

const toNumber = (text: string) => Number(text.replace(/,/g, ""));
// 0.1억처럼 소수가 섞이면 부동소수점 오차가 남아 원 단위로 반올림한다.
const won = (value: number) => Math.round(value);

export function findMoneyFirst(text: string): MoneyMatch[] {
  return [...text.matchAll(FIRST_RE)].map((m) => ({
    text: m[0],
    index: m.index,
    value: won(toNumber(m[1]) * UNIT[m[2] ?? ""]),
  }));
}

export function findMoneyJoined(text: string): MoneyMatch[] {
  return [...text.matchAll(JOINED_RE)].map((m) => {
    let sum = 0;
    for (const part of m[0].matchAll(PART_RE)) sum += toNumber(part[1]) * UNIT[part[2] ?? ""];
    return { text: m[0], index: m.index, value: won(sum) };
  });
}

export function findMoneyNested(text: string): MoneyMatch[] {
  return [...text.matchAll(NESTED_RE)].map((m) => {
    let sum = 0;
    for (const group of m[0].matchAll(NESTED_GROUP_RE)) {
      let small = 0;
      for (const part of group[1].matchAll(SMALL_PART_RE)) {
        small += toNumber(part[1]) * UNIT[part[2] ?? ""];
      }
      sum += small * UNIT[group[2] ?? ""];
    }
    return { text: m[0], index: m.index, value: won(sum) };
  });
}
