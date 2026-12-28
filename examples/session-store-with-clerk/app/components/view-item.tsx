"use client";

import { useEffect } from "react";
import { viewItem } from "../actions";
import { useAction } from "./notice";

/** Reports that the user opened the page of an item. */
export function ViewItem({ id }: { id: number }) {
  const { run } = useAction();
  useEffect(() => run(() => viewItem(id)), [id, run]);
  return null;
}
