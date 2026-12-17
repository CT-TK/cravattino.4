"use client";
import { useActionState } from "react";
import { loginAction } from "../actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, {});
  return (
    <form action={action}>
      <span className="wordmark">CRAVATTINO</span>
      <h1 style={{ fontFamily: "var(--body)", fontSize: "1.2rem", fontWeight: 600, marginBottom: 18 }}>Admin sign in</h1>
      <div aria-live="polite">{state?.error && <p className="form-status err">{state.error}</p>}</div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required aria-invalid={!!state?.error} />
      </div>
      <button className="btn block" type="submit" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
