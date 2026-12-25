"use client";
import { useState } from "react";
import { GlassCard } from "@/components/glass-card";
import { GoldButton } from "@/components/gold-button";
import { Field, Input } from "@/components/ui/field";
import { useAuth } from "@/hooks/use-auth";

export default function ResetPasswordPage() {
  const { updatePassword, user, loading } = useAuth();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await updatePassword(password);
      window.location.assign("/");
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-svh place-items-center px-5">
      <GlassCard className="w-full max-w-md p-8 md:p-10">
        <h1 className="font-display text-5xl font-light">New password</h1>
        {!loading && !user ? (
          <p className="mt-5 text-sm text-mist">
            This page only works from a reset email. <a href="/" className="text-gold">Request a new link</a>.
          </p>
        ) : (
          <form onSubmit={submit} className="mt-8 space-y-6">
            <Field label="At least 8 characters">
              <Input type="password" minLength={8} required autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </Field>
            {error && <p role="alert" className="text-sm text-[#f0a9a0]">{error}</p>}
            <GoldButton type="submit" loading={busy} className="w-full">Save password</GoldButton>
          </form>
        )}
      </GlassCard>
    </main>
  );
}
