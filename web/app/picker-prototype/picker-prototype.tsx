"use client";

import { Suspense, useState } from "react";
import { PrototypeSwitcher } from "../components/prototype-switcher";
import { VariantA, VariantB, VariantC, VariantD } from "./variants";
import type { PickerValue } from "./variants";

const VARIANTS = [
  { key: "a", Component: VariantA },
  { key: "b", Component: VariantB },
  { key: "c", Component: VariantC },
  { key: "d", Component: VariantD },
];

export function PickerPrototype({ variant }: { variant: string }) {
  const pad = (n: number) => String(n).padStart(2, "0");
  const now = new Date();
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const [value, setValue] = useState<PickerValue>({
    date: today,
    startsAt: "09:00",
    endsAt: "10:30",
  });

  const active = VARIANTS.find((v) => v.key === variant) ?? VARIANTS[0]!;

  return (
    <main className="picker-lab">
      <aside className="picker-panel" aria-label="检查器原型">
        <h2 className="picker-panel-heading">检查器</h2>
        <p className="picker-panel-item">时间块 · 写项目周报</p>
        <active.Component
          value={value}
          onChange={(patch) => setValue((v) => ({ ...v, ...patch }))}
        />
      </aside>
      <section className="picker-state" aria-label="当前状态">
        <h3 className="picker-state-title">当前状态</h3>
        <dl className="picker-state-list">
          <dt>date</dt>
          <dd>{value.date}</dd>
          <dt>startsAt</dt>
          <dd>{value.startsAt ? `${value.date}T${value.startsAt}` : "—"}</dd>
          <dt>endsAt</dt>
          <dd>{value.endsAt ? `${value.date}T${value.endsAt}` : "—"}</dd>
        </dl>
      </section>
      <Suspense fallback={null}>
        <PrototypeSwitcher
          variants={VARIANTS.map((v) => ({ key: v.key, label: v.Component.name }))}
        />
      </Suspense>
    </main>
  );
}
