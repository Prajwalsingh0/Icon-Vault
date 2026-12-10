// @ts-nocheck
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { SignInButtons, UserButton } from "@/lib/auth/gates";
import { authClient, authEnabled } from "@/lib/auth/client";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

export const Route = createFileRoute("/login")({ component: LoginPage });

function LoginPage() {
  const { user, isPending } = useCurrentUserState();
  const [mode, setMode] = useState("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!isPending && user) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold">You're signed in</h1>
        <p className="mt-2 text-sm text-muted-foreground">Favorites and collections sync to your account.</p>
        <div className="mt-6 flex justify-center"><UserButton /></div>
        <Link to="/" className="mt-6 inline-flex h-11 items-center text-sm underline">Back to IconVault</Link>
      </div>
    );
  }

  async function submitEmail(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const fn = mode === "signup" ? authClient.signUp.email : authClient.signIn.email;
      const { error: err } = await fn({ email, password, name: email.split("@")[0] });
      if (err) setError(err.message || "Sign-in failed");
      else window.location.href = "/";
    } catch {
      setError("Sign-in failed. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Sign in to IconVault</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Sync favorites and personal collections across devices. Browsing, search, copy, and download work without an account.
      </p>
      <div className="mt-8">
        <SignInButtons />
      </div>
      {authEnabled ? (
        <>
          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
          </div>
          <form onSubmit={submitEmail} className="flex flex-col gap-3">
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-muted-foreground">Email</span>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                className="h-11 rounded-lg border border-border bg-card px-3 text-sm shadow-border outline-none focus:ring-2 focus:ring-ring" />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-muted-foreground">Password</span>
              <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)}
                className="h-11 rounded-lg border border-border bg-card px-3 text-sm shadow-border outline-none focus:ring-2 focus:ring-ring" />
            </label>
            {error ? <p className="text-sm text-destructive" role="alert">{error}</p> : null}
            <button type="submit" disabled={busy}
              className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-60">
              {busy ? "Working…" : mode === "signup" ? "Create account" : "Sign in"}
            </button>
            <button type="button" onClick={() => setMode(mode === "signup" ? "signin" : "signup")}
              className="text-sm text-muted-foreground underline-offset-4 hover:underline">
              {mode === "signup" ? "Already have an account? Sign in" : "New here? Create an account"}
            </button>
          </form>
        </>
      ) : null}
    </div>
  );
}
