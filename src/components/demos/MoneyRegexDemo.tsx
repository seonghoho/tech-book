"use client";

import { useState } from "react";
import {
  findMoneyFirst,
  findMoneyJoined,
  findMoneyNested,
  type MoneyMatch,
} from "@/lib/demos/money";
import DemoFrame, { DemoButton, TextInput } from "./DemoFrame";

const SAMPLES = [
  "월 36만 9천 원 지급",
  "최대 3천만 원, 추가 2천5백만 원",
  "1억 2,000만 원 또는 295,200원",
];

const VERSIONS = [
  { name: "처음 정규식", find: findMoneyFirst },
  { name: "조각을 이어 붙인 정규식", find: findMoneyJoined },
  { name: "겹친 단위까지 잡는 정규식", find: findMoneyNested },
];

function Highlighted({ text, matches }: { text: string; matches: MoneyMatch[] }) {
  const parts = [];
  let cursor = 0;
  for (const match of matches) {
    parts.push(text.slice(cursor, match.index));
    parts.push(
      <mark key={match.index} className="demo-mark">
        {match.text}
      </mark>,
    );
    cursor = match.index + match.text.length;
  }
  parts.push(text.slice(cursor));
  return <>{parts}</>;
}

export default function MoneyRegexDemo() {
  const [text, setText] = useState(SAMPLES[0]);

  return (
    <DemoFrame
      title="문장을 넣고 세 정규식 비교하기"
      hint="금액이 들어간 문장을 바꿔 보세요. 칠해진 부분이 정규식이 잡은 금액입니다."
      controls={SAMPLES.map((sample) => (
        <DemoButton key={sample} onClick={() => setText(sample)}>
          {sample}
        </DemoButton>
      ))}
    >
      <TextInput label="문장" value={text} onChange={setText} />
      <div className="mt-4 divide-y divide-[color:var(--color-border)] border-y border-[color:var(--color-border)]">
        {VERSIONS.map(({ name, find }) => {
          const matches = find(text);
          return (
            <div key={name} className="py-3">
              <p className="text-xs text-[color:var(--color-text-muted)]">{name}</p>
              <p className="mt-1 break-words text-[15px] leading-7 text-[color:var(--color-text-primary)]">
                <Highlighted text={text} matches={matches} />
              </p>
              <p className="mt-0.5 text-sm tabular-nums text-[color:var(--color-text-secondary)]">
                {matches.length
                  ? matches.map((match) => `${match.value.toLocaleString("ko-KR")}원`).join(", ")
                  : "잡은 금액 없음"}
              </p>
            </div>
          );
        })}
      </div>
    </DemoFrame>
  );
}
