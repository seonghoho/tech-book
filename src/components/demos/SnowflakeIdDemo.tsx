"use client";

import { useState } from "react";
import { inspectId } from "@/lib/demos/snowflake";
import DemoFrame, { DemoButton, Rows, TextInput } from "./DemoFrame";

const SAMPLES = [
  { label: "Snowflake 크기", id: "751234567890123456" },
  { label: "안전한 최댓값", id: "9007199254740991" },
  { label: "최댓값 + 2", id: "9007199254740993" },
];

export default function SnowflakeIdDemo() {
  const [id, setId] = useState(SAMPLES[0].id);
  const result = inspectId(id.trim());

  return (
    <DemoFrame
      title="ID를 Number로 바꾸면 무엇이 남을까"
      hint="숫자 ID를 넣어 보세요. 30자리까지 계산합니다."
      controls={SAMPLES.map((sample) => (
        <DemoButton key={sample.id} onClick={() => setId(sample.id)}>
          {sample.label}
        </DemoButton>
      ))}
    >
      <TextInput label="문자열 ID" value={id} onChange={setId} />
      <div className="mt-4">
        {result ? (
          <Rows
            rows={[
              { name: "Number(id)가 출력하는 값", value: result.display, bad: !result.roundTrips },
              {
                name: "실제로 저장된 정수",
                value: `${result.exact} (원래 값과의 차이 ${result.drift})`,
                bad: !result.roundTrips,
              },
              {
                name: "Number.isSafeInteger",
                value: String(result.safe),
                bad: !result.safe,
              },
              {
                name: "같은 숫자가 되는 주변 ID",
                value: result.collisions
                  ? `앞뒤 500개 안에 ${result.collisions}개`
                  : "앞뒤 500개 안에 없음",
                bad: result.collisions > 0,
              },
            ]}
          />
        ) : (
          <p className="text-sm text-[color:var(--color-text-muted)]">
            1부터 시작하는 숫자만 30자리까지 넣어 주세요.
          </p>
        )}
      </div>
    </DemoFrame>
  );
}
