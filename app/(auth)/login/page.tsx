"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthShell } from "@/components/AuthShell";
import { Alert, Button, Field, Input } from "@/components/ui";
import { api, ApiError, errorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { AuthResponse } from "@/lib/types";

export default function LoginPage() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [needsActivation, setNeedsActivation] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNeedsActivation(false);
    try {
      const res = await api<AuthResponse>("/api/auth/login", { body: { phoneNumber: phone, password } });
      signIn(res);
      router.replace("/");
    } catch (err) {
      setNeedsActivation(err instanceof ApiError && err.code === "activation_required");
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      lead="Log in with your mobile number."
      footer={<>New here? <Link href="/signup" className="text-ink underline underline-offset-4">Create your account</Link></>}
    >
      <form onSubmit={submit} className="space-y-5">
        {error && (
          <Alert tone={needsActivation ? "info" : "error"}>
            {error}{" "}
            {needsActivation && <Link href={`/activate?phone=${encodeURIComponent(phone)}`} className="font-medium underline">Activate now</Link>}
          </Alert>
        )}
        <Field label="Mobile number" htmlFor="phone">
          <Input id="phone" type="tel" autoComplete="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0803 123 4567" />
        </Field>
        <Field label="Password" htmlFor="password">
          <Input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <Button type="submit" loading={busy} className="w-full py-3.5">Log in</Button>
        <p className="text-center text-sm text-muted">
          Added by your branch, or forgot your password?{" "}
          <Link href="/activate" className="text-ink underline underline-offset-4">Use an activation code</Link>
        </p>
      </form>
    </AuthShell>
  );
}
