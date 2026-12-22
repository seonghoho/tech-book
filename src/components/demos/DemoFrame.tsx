import type { ReactNode } from "react";

type FrameProps = {
  title: string;
  hint: string;
  controls?: ReactNode;
  children: ReactNode;
  result?: ReactNode;
};

// 글 안에 놓는 재현 데모의 공통 틀. 본문 prose 스타일이 섞이지 않게 not-prose로 둔다.
export default function DemoFrame({ title, hint, controls, children, result }: FrameProps) {
  return (
    <section
      aria-label={`직접 해보기: ${title}`}
      className="not-prose my-8 overflow-hidden rounded-[12px] border border-[color:var(--color-border-strong)] bg-[color:var(--color-surface)]"
    >
      <div className="border-b border-[color:var(--color-border)] bg-[color:var(--color-surface-elevated)] px-4 py-3 sm:px-5">
        <p className="text-[15px] font-semibold text-[color:var(--color-text-primary)] [word-break:keep-all]">
          <span className="mr-2 text-[color:var(--color-accent)]">직접 해보기</span>
          {title}
        </p>
        <p className="mt-1 text-sm leading-6 text-[color:var(--color-text-secondary)] [word-break:keep-all]">
          {hint}
        </p>
      </div>
      {controls ? (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-[color:var(--color-border)] px-4 py-3 sm:px-5">
          {controls}
        </div>
      ) : null}
      <div className="px-4 py-4 sm:px-5">{children}</div>
      {result ? (
        <div className="border-t border-[color:var(--color-border)] px-4 py-3 text-sm leading-6 text-[color:var(--color-text-secondary)] [word-break:keep-all] sm:px-5">
          {result}
        </div>
      ) : null}
    </section>
  );
}

type ChoiceProps<T extends string> = {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
};

export function Choice<T extends string>({ label, value, options, onChange }: ChoiceProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`min-h-10 rounded-full border px-3.5 text-sm font-medium transition-colors duration-200 ease-out ${
              active
                ? "border-[color:var(--color-accent)] bg-[color:var(--color-accent-soft)] text-[color:var(--color-text-primary)]"
                : "border-[color:var(--color-border)] text-[color:var(--color-text-secondary)] hover:border-[color:var(--color-border-strong)]"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

type ToggleProps = { label: string; checked: boolean; onChange: (checked: boolean) => void };

export function Toggle({ label, checked, onChange }: ToggleProps) {
  return (
    <label className="flex min-h-10 cursor-pointer items-center gap-2 text-sm text-[color:var(--color-text-secondary)]">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-4 w-4 accent-[color:var(--color-accent)]"
      />
      {label}
    </label>
  );
}

type RangeProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  display: string;
  onChange: (value: number) => void;
};

export function Range({ label, value, min, max, step = 1, display, onChange }: RangeProps) {
  return (
    <label className="block text-sm text-[color:var(--color-text-secondary)]">
      <span className="flex justify-between gap-3">
        <span>{label}</span>
        <span className="font-semibold tabular-nums text-[color:var(--color-text-primary)]">
          {display}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-1 h-8 w-full accent-[color:var(--color-accent)]"
      />
    </label>
  );
}

export function DemoButton({
  onClick,
  disabled,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="min-h-10 rounded-full border border-[color:var(--color-border-strong)] px-4 text-sm font-medium text-[color:var(--color-text-primary)] transition-colors duration-200 ease-out hover:border-[color:var(--color-accent)] disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}

export function TextInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block text-sm text-[color:var(--color-text-secondary)]">
      {label}
      <input
        type="text"
        value={value}
        spellCheck={false}
        maxLength={300}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 h-11 w-full rounded-[12px] border border-[color:var(--color-border-strong)] bg-[color:var(--color-bg)] px-3 text-base text-[color:var(--color-text-primary)] outline-none focus:border-[color:var(--color-accent)]"
      />
    </label>
  );
}

/** 이름과 값을 줄로 보여 주는 결과 표 */
export function Rows({ rows }: { rows: { name: string; value: ReactNode; bad?: boolean }[] }) {
  return (
    <dl className="divide-y divide-[color:var(--color-border)] border-y border-[color:var(--color-border)] text-sm">
      {rows.map((row) => (
        <div key={row.name} className="grid gap-x-4 gap-y-0.5 py-2.5 sm:grid-cols-[13rem_1fr]">
          <dt className="text-[color:var(--color-text-muted)]">{row.name}</dt>
          <dd
            className={`min-w-0 break-all font-medium tabular-nums ${
              row.bad ? "demo-bad" : "text-[color:var(--color-text-primary)]"
            }`}
          >
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
