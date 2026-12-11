"use client";

import { useState } from "react";
import { CONDITIONS, MARKET_CATEGORIES } from "@/lib/constants";
import { Alert, Button, Field, Input, Select, Textarea } from "./ui";

export type MarketFormValue = { title: string; description: string; category: string; condition: string };

export function MarketplaceForm({ initial, submitLabel, onSubmit, children }: {
  initial?: MarketFormValue;
  submitLabel: string;
  onSubmit: (v: MarketFormValue) => Promise<void>;
  children?: React.ReactNode;
}) {
  const [v, setV] = useState<MarketFormValue>(initial ?? { title: "", description: "", category: "", condition: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof MarketFormValue) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setV({ ...v, [k]: e.target.value });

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
      <Field label="What are you giving away?" htmlFor="title">
        <Input id="title" required minLength={3} maxLength={140} value={v.title} onChange={set("title")} placeholder="e.g. Study desk and chair" />
      </Field>
      <Field label="Description" htmlFor="desc" hint="Size, colour, pickup location, anything that helps.">
        <Textarea id="desc" required maxLength={2000} value={v.description} onChange={set("description")} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Category" htmlFor="cat">
          <Select id="cat" value={v.category} onChange={set("category")}>
            <option value="">Choose…</option>
            {MARKET_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </Select>
        </Field>
        <Field label="Condition" htmlFor="cond">
          <Select id="cond" value={v.condition} onChange={set("condition")}>
            <option value="">Choose…</option>
            {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
          </Select>
        </Field>
      </div>
      {children}
      <Button type="submit" loading={busy}>{submitLabel}</Button>
    </form>
  );
}
