"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AuthShell } from "@/components/AuthShell";
import { Alert, Button, Field, Input } from "@/components/ui";
import { api, errorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { AuthResponse } from "@/lib/types";

export default function ActivatePage() {
  return (
    <Suspense>
      <ActivateForm />
    </Suspense>
  );
}

function ActivateForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { signIn } = useAuth();
  const [form, setForm] = useState({ phoneNumber: params.get("phone") ?? "", activationCode: "", password: "", confirm: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password !== form.confirm) return setError("Passwords don't match.");
    setBusy(true);
    setError(null);
    try {
      const res = await api<AuthResponse>("/api/auth/activate", {
        body: { phoneNumber: form.phoneNumber, activationCode: form.activationCode, password: form.password },
      });
      signIn(res);
      router.replace("/");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Activate your account"
      lead="Enter the 8-character code from your branch president, then choose a password."
      footer={<>Have a password? <Link href="/login" className="text-ink underline underline-offset-4">Log in</Link></>}
    >
      <form onSubmit={submit} className="space-y-5">
        {error && <Alert>{error}</Alert>}
        <Field label="Mobile number" htmlFor="phone">
          <Input id="phone" type="tel" required autoComplete="tel" value={form.phoneNumber} onChange={set("phoneNumber")} />
        </Field>
        <Field label="Activation code" htmlFor="code">
          <Input id="code" required autoComplete="one-time-code" className="font-mono uppercase tracking-[0.3em]" maxLength={8} value={form.activationCode} onChange={set("activationCode")} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="New password" htmlFor="password" hint="At least 8 characters.">
            <Input id="password" type="password" required minLength={8} autoComplete="new-password" value={form.password} onChange={set("password")} />
          </Field>
          <Field label="Confirm password" htmlFor="confirm">
            <Input id="confirm" type="password" required minLength={8} autoComplete="new-password" value={form.confirm} onChange={set("confirm")} />
          </Field>
        </div>
        <Button type="submit" loading={busy} className="w-full py-3.5">Activate and log in</Button>
      </form>
    </AuthShell>
  );
}
