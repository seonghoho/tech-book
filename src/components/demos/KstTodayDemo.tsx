"use client";

import { useState } from "react";
import { kstInstant, seoulDay, utcSliceDay } from "@/lib/demos/kstDate";
import DemoFrame, { Range, Rows } from "./DemoFrame";

const DAY = "2026-10-12";

export default function KstTodayDemo() {
  const [minutes, setMinutes] = useState(8 * 60 + 30);
  const at = kstInstant(DAY, minutes);
  const sliced = utcSliceDay(at);
  const seoul = seoulDay(at);
  const clock = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

  return (
    <DemoFrame
      title="한국 시각을 옮기며 오늘 날짜 비교하기"
      hint="시각을 오전 9시 앞뒤로 옮겨 보세요."
      result={
        sliced === seoul
          ? "두 날짜가 같아서 이 시각에는 버그가 보이지 않습니다."
          : "UTC로는 아직 전날이라 달력에서 어제를 고를 수 있습니다."
      }
    >
      <Range
        label={`한국 시각 (${DAY})`}
        value={minutes}
        min={0}
        max={23 * 60 + 30}
        step={30}
        display={clock}
        onChange={setMinutes}
      />
      <div className="mt-3">
        <Rows
          rows={[
            { name: "toISOString()", value: at.toISOString() },
            { name: "toISOString().slice(0, 10)", value: sliced, bad: sliced !== seoul },
            { name: "Intl, timeZone: Asia/Seoul", value: seoul },
          ]}
        />
      </div>
    </DemoFrame>
  );
}
