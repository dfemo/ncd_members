"use client";

import { useState } from "react";
import { WISH_CATEGORIES } from "@/lib/constants";
import { Alert, Button, Field, Input, Select, Textarea } from "./ui";

export type WishFormValue = { title: string; description: string; category: string };

export function WishForm({ initial, onSubmit, submitLabel }: { initial?: WishFormValue; onSubmit: (v: WishFormValue) => Promise<void>; submitLabel: string }) {
  const [v, setV] = useState<WishFormValue>(initial ?? { title: "", description: "", category: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof WishFormValue) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setV({ ...v, [k]: e.target.value });
  return (
    <form
      className="space-y-5"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError(null);
        try { await onSubmit(v); } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
      }}
    >
      {error && <Alert>{error}</Alert>}
      <Alert tone="info">Your branch president reviews each request before it is shown to members.</Alert>
      <Field label="What do you need help with?" htmlFor="wtitle">
        <Input id="wtitle" required minLength={3} maxLength={140} value={v.title} onChange={set("title")} placeholder="e.g. Textbooks for final year" />
      </Field>
      <Field label="Tell members more" htmlFor="wdesc">
        <Textarea id="wdesc" required maxLength={2000} value={v.description} onChange={set("description")} />
      </Field>
      <Field label="Category" htmlFor="wcat">
        <Select id="wcat" value={v.category} onChange={set("category")}>
          <option value="">Choose…</option>
          {WISH_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </Select>
      </Field>
      <Button type="submit" loading={busy}>{submitLabel}</Button>
    </form>
  );
}
