"use client";

import { useState } from "react";
import {
  browserDestination,
  safeReturnPathAfter,
  safeReturnPathBefore,
} from "@/lib/demos/returnPath";
import DemoFrame, { DemoButton, Rows, TextInput } from "./DemoFrame";

const SAMPLES = ["/stocks/../login", "/x/%2e%2e/api/v1", "/jobs/../stocks?q=1", "//evil.test"];

export default function ReturnPathDemo() {
  const [value, setValue] = useState(SAMPLES[0]);
  const before = safeReturnPathBefore(value);
  const after = safeReturnPathAfter(value);
  const describe = (result: string) =>
    result === value ? `통과 → ${browserDestination(result)}에 도착` : "막음 → / 로 이동";

  return (
    <DemoFrame
      title="복귀 경로를 넣고 두 검사 비교하기"
      hint="next에 들어올 값을 바꿔 보세요. 이 화면은 계산만 하고 실제로 이동하지 않습니다."
      controls={SAMPLES.map((sample) => (
        <DemoButton key={sample} onClick={() => setValue(sample)}>
          {sample}
        </DemoButton>
      ))}
    >
      <TextInput label="next 값" value={value} onChange={setValue} />
      <div className="mt-4">
        <Rows
          rows={[
            { name: "브라우저가 해석한 주소", value: browserDestination(value) },
            { name: "문자열만 검사", value: describe(before), bad: before !== after },
            { name: "풀어 둔 값으로 검사", value: describe(after) },
          ]}
        />
      </div>
    </DemoFrame>
  );
}
