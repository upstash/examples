"use client";

import { rateItem } from "../actions";
import { useAction } from "./notice";

export function Stars({ rate }: { rate: number }) {
  return (
    <span role="img" aria-label={`${rate} of 5 stars`}>
      {"\u2605".repeat(rate)}{"\u2606".repeat(5 - rate)}
    </span>
  );
}

export function RateItem({ id, rate }: { id: number; rate: number }) {
  const { pending, run } = useAction();
  return (
    <fieldset disabled={pending} className="text-2xl">
      <legend className="text-sm">Rate this item</legend>
      {[1, 2, 3, 4, 5].map((value) => (
        <button key={value} aria-label={`${value} of 5 stars`} onClick={() => run(() => rateItem(id, value))}>
          {value <= rate ? "\u2605" : "\u2606"}
        </button>
      ))}
    </fieldset>
  );
}
