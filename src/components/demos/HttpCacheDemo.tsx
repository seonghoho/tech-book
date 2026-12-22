"use client";

import { useState } from "react";
import { decideCache, POLICY_HEADER, type CachePolicy } from "@/lib/demos/httpCache";
import DemoFrame, { Choice, Range, Rows, Toggle } from "./DemoFrame";

const POLICIES = [
  { value: "none", label: "헤더 없음" },
  { value: "no-cache", label: "no-cache" },
  { value: "no-store", label: "no-store" },
  { value: "max-age", label: "max-age 1일" },
  { value: "immutable", label: "1년 + immutable" },
] as const;

const OUTCOME = {
  cache: "요청 없이 저장본 사용",
  "304": "재검증 요청 → 304, 본문 0바이트",
  "200": "요청 → 200, 전체 본문 다시 받음",
};

export default function HttpCacheDemo() {
  const [policy, setPolicy] = useState<CachePolicy>("none");
  const [lastModifiedDays, setLastModifiedDays] = useState(92);
  const [storedDays, setStoredDays] = useState(3);
  const [changed, setChanged] = useState(true);
  const { fresh, outcome, stale } = decideCache({
    policy,
    lastModifiedDays,
    storedDays,
    changed,
  });

  return (
    <DemoFrame
      title="배포 뒤 다시 방문하면 어떤 요청이 갈까"
      hint="정책과 날짜를 바꿔 보세요. ETag가 있고 헤더 없는 응답은 Last-Modified 경과 시간의 10%만큼 신선하다고 가정한 계산입니다."
      controls={<Choice label="캐시 정책" value={policy} options={POLICIES} onChange={setPolicy} />}
      result={
        stale ? (
          <strong className="demo-bad">서버의 파일은 바뀌었는데 사용자는 옛 파일을 봅니다.</strong>
        ) : (
          "사용자가 보는 파일은 서버의 파일과 같습니다."
        )
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Range
          label="받을 때 파일의 나이"
          value={lastModifiedDays}
          min={0}
          max={365}
          display={`${lastModifiedDays}일`}
          onChange={setLastModifiedDays}
        />
        <Range
          label="받은 뒤 지난 기간"
          value={storedDays}
          min={0}
          max={60}
          display={`${storedDays}일`}
          onChange={setStoredDays}
        />
      </div>
      <Toggle label="그 사이 새 파일을 배포함" checked={changed} onChange={setChanged} />
      <div className="mt-3">
        <Rows
          rows={[
            { name: "응답 헤더", value: POLICY_HEADER[policy] },
            {
              name: "신선한 기간",
              value: policy === "no-store" ? "저장하지 않음" : `${fresh.toFixed(1)}일`,
            },
            { name: "다시 방문할 때", value: OUTCOME[outcome], bad: stale },
          ]}
        />
      </div>
    </DemoFrame>
  );
}
