"use client";
import type { User } from "@supabase/supabase-js";
import { useCallback, useEffect, useState } from "react";
import { hasSupabase, isDemo } from "@/lib/config";
import { createClient } from "@/lib/supabase/client";

async function access(body: Record<string, string>) {
  const res = await fetch("/api/access", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "Something went wrong. Try again.");
}

function client() {
  if (!hasSupabase) throw new Error("The site isn't connected to a database yet.");
  return createClient();
}

const callback = (next: string) => `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<"guest" | "admin" | null>(null);
  const [loading, setLoading] = useState(hasSupabase);

  useEffect(() => {
    if (!hasSupabase) return;
    const supabase = createClient();
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const next = session?.user ?? null;
      setUser(next);
      setLoading(false);
      if (!next) return setRole(null);
      // Deferred: calling Supabase inside this callback can deadlock.
      setTimeout(async () => {
        const { data: profile } = await supabase.from("profiles").select("role").eq("id", next.id).single();
        setRole(profile?.role ?? null);
      });
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const signIn = useCallback(async (email: string, password: string, code: string) => {
    if (isDemo) return access({ mode: "demo", email, password });
    const { error } = await client().auth.signInWithPassword({ email, password });
    if (error) throw new Error("That email and password don't match. Try again or reset your password.");
    if (code) await access({ mode: "redeem", code });
  }, []);

  /** Returns false when the person still has to confirm their email. */
  const signUp = useCallback(async (email: string, password: string, code: string, name: string) => {
    if (isDemo) throw new Error("Accounts can't be created in demo mode. Use a demo account below.");
    await access({ mode: "stash", code });
    const { data, error } = await client().auth.signUp({
      email,
      password,
      options: { data: { full_name: name }, emailRedirectTo: callback("/invitation") },
    });
    if (error) throw new Error(error.message);
    if (!data.session) return false;
    await access({ mode: "redeem", code });
    return true;
  }, []);

  const signInWithGoogle = useCallback(async (code: string, next: string) => {
    if (isDemo) throw new Error("Google sign-in works once Supabase is connected.");
    if (code) await access({ mode: "stash", code });
    const { error } = await client().auth.signInWithOAuth({ provider: "google", options: { redirectTo: callback(next) } });
    if (error) throw new Error(error.message);
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    if (isDemo) throw new Error("Password reset works once Supabase is connected.");
    const { error } = await client().auth.resetPasswordForEmail(email, { redirectTo: callback("/reset-password") });
    if (error) throw new Error(error.message);
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    const { error } = await client().auth.updateUser({ password });
    if (error) throw new Error(error.message);
  }, []);

  const redeemCode = useCallback((code: string) => access({ mode: "redeem", code }), []);
  const continueAsGuest = useCallback((code: string) => access({ mode: "guest", code }), []);

  return { user, role, loading, signIn, signUp, signInWithGoogle, resetPassword, updatePassword, redeemCode, continueAsGuest };
}
