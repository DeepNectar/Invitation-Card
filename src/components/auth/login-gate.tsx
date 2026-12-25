"use client";
import { motion } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import { GlassCard } from "@/components/glass-card";
import { GoldButton } from "@/components/gold-button";
import { Loader } from "@/components/loader";
import { Field, Input } from "@/components/ui/field";
import { useAuth } from "@/hooks/use-auth";
import { DEMO } from "@/lib/config";

type Mode = "signin" | "signup" | "forgot";

interface Props {
  image: string;
  imageAlt: string;
  quote: string;
  attribution: string;
  next: string;
  demo: boolean;
  signedInAs: string | null;
  initialError: string | null;
}

export function LoginGate({ image, imageAlt, quote, attribution, next, demo, signedInAs, initialError }: Props) {
  const auth = useAuth();
  const [mode, setMode] = useState<Mode>("signin");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(initialError);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [leaving, setLeaving] = useState(false);

  async function run(task: () => Promise<boolean | void>, destination: string | null = next) {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const done = await task();
      if (done === false) setNotice("Check your email to confirm your account, then you're in.");
      else if (destination) {
        setLeaving(true);
        // A full load so the server sees the new session cookie.
        window.location.assign(destination);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (signedInAs) return run(() => auth.redeemCode(code));
    if (mode === "forgot")
      return run(async () => {
        await auth.resetPassword(email);
        setNotice("If that address has an account, a reset link is on its way.");
      }, null);
    if (mode === "signup") {
      if (!code) return setError("Enter the invitation code from your card to create an account.");
      return run(() => auth.signUp(email, password, code, name));
    }
    return run(() => auth.signIn(email, password, code));
  }

  function viewAsGuest() {
    if (!code) return setError("Enter your invitation code above, then continue as a guest.");
    run(() => auth.continueAsGuest(code), "/invitation");
  }

  const title = signedInAs ? "One more step" : mode === "signup" ? "Create your account" : mode === "forgot" ? "Reset your password" : "You’re invited";
  const linkClass = "text-champagne underline decoration-gold/40 underline-offset-4 hover:decoration-gold";

  return (
    <main className="grid min-h-svh lg:grid-cols-[1.15fr_1fr]">
      {leaving && <Loader />}
      <section className="relative h-[42svh] overflow-hidden lg:sticky lg:top-0 lg:h-svh">
        <Image src={image} alt={imageAlt} fill priority sizes="(min-width: 1024px) 55vw, 100vw" className="animate-kenburns object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-ink/20" />
        <motion.figure
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.4, delay: 0.3 }}
          className="absolute inset-x-0 bottom-0 p-6 md:p-14"
        >
          <blockquote className="max-w-xl font-display text-2xl font-light italic leading-snug md:text-5xl md:leading-[1.15]">“{quote}”</blockquote>
          <figcaption className="mt-4 text-xs text-champagne/70">{attribution}</figcaption>
        </motion.figure>
      </section>

      <section className="relative flex items-center justify-center px-5 py-12 md:px-10">
        <div aria-hidden className="pointer-events-none absolute inset-0 glow" />
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }} className="relative w-full max-w-md">
          <GlassCard className="p-7 md:p-10">
            <h1 className="font-display text-5xl font-light">{title}</h1>
            <p className="mt-3 text-sm text-mist">
              {signedInAs ? `Signed in as ${signedInAs}. Enter your code to open the invitation.` : "Sign in to open the invitation and send your reply."}
            </p>

            <form onSubmit={submit} className="mt-8 space-y-5">
              {mode !== "forgot" && (
                <Field label="Invitation code">
                  <Input
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="Enter invitation code"
                    autoCapitalize="characters"
                    autoComplete="off"
                    required={Boolean(signedInAs) || mode === "signup"}
                    className="font-display text-2xl tracking-[0.18em] placeholder:font-sans placeholder:text-base placeholder:tracking-normal"
                  />
                </Field>
              )}
              {!signedInAs && (
                <>
                  {mode === "signup" && (
                    <Field label="Your name">
                      <Input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required maxLength={120} />
                    </Field>
                  )}
                  <Field label="Email">
                    <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
                  </Field>
                  {mode !== "forgot" && (
                    <Field label="Password">
                      <Input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete={mode === "signup" ? "new-password" : "current-password"}
                        minLength={8}
                        required
                      />
                    </Field>
                  )}
                  {mode === "signin" && (
                    <button type="button" onClick={() => setMode("forgot")} className="text-xs text-mist hover:text-champagne">
                      Forgot password?
                    </button>
                  )}
                </>
              )}

              <div aria-live="polite">
                {error && <p className="text-sm text-[#f0a9a0]">{error}</p>}
                {notice && <p className="text-sm text-gold">{notice}</p>}
              </div>

              <GoldButton type="submit" loading={busy} className="w-full">
                {signedInAs ? "Open invitation" : mode === "signup" ? "Create account" : mode === "forgot" ? "Send reset link" : "Sign in"}
              </GoldButton>
            </form>

            {signedInAs ? (
              <form action="/auth/signout" method="post" className="mt-4 text-center">
                <GoldButton type="submit" variant="quiet">Use a different account</GoldButton>
              </form>
            ) : (
              <>
                {mode !== "forgot" && (
                  <div className="mt-3 space-y-1">
                    <GoldButton variant="outline" className="w-full" disabled={busy} onClick={() => run(() => auth.signInWithGoogle(code, next), null)}>
                      <svg viewBox="0 0 24 24" className="size-4" aria-hidden fill="currentColor">
                        <path d="M12 10.2v3.9h5.5c-.25 1.4-1.7 4.1-5.500 4.1-3.3 0-6-2.750-6-6.100s2.700-6.100 6-6.100c1.900 0 3.150.800 3.870 1.500l2.640-2.540C16.820 3.380 14.620 2.400 12 2.400 6.700 2.400 2.400 6.700 2.400 12s4.300 9.600 9.600 9.600c5.540 0 9.200-3.900 9.200-9.380 0-.630-.070-1.110-.160-1.590z" />
                      </svg>
                      Continue with Google
                    </GoldButton>
                    <GoldButton variant="quiet" className="w-full" disabled={busy} onClick={viewAsGuest}>
                      Continue as guest (view only)
                    </GoldButton>
                  </div>
                )}
                <p className="mt-5 text-center text-xs text-mist">
                  {mode === "signin" ? "First time here? " : ""}
                  <button type="button" className={linkClass} onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(null); setNotice(null); }}>
                    {mode === "signin" ? "Create an account" : "Back to sign in"}
                  </button>
                </p>
              </>
            )}
          </GlassCard>

          {demo && (
            <div className="mt-6 text-center text-xs leading-6 text-mist">
              <p>Demo mode. Code {DEMO.code}, password {DEMO.password}.</p>
              <div className="mt-1 flex justify-center gap-5">
                {[["Sign in as guest", DEMO.member], ["Sign in as host", DEMO.admin]].map(([label, who]) => (
                  <button key={who} type="button" className={linkClass} disabled={busy} onClick={() => run(() => auth.signIn(who, DEMO.password, ""), who === DEMO.admin ? "/admin" : next)}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </section>
    </main>
  );
}
