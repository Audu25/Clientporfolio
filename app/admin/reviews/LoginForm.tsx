"use client";

import { useActionState } from "react";
import { login } from "./actions";

export default function LoginForm() {
  const [error, action, pending] = useActionState(login, "");

  return (
    <form action={action} className="mt-8 max-w-sm">
      <label htmlFor="password" className="block text-sm font-semibold">
        Password
      </label>
      <input
        id="password"
        name="password"
        type="password"
        required
        autoComplete="current-password"
        className="field"
      />
      <p role="alert" className="mt-2 text-sm font-semibold empty:hidden">
        {error}
      </p>
      <button type="submit" disabled={pending} className="btn btn-primary mt-4 disabled:opacity-50">
        {pending ? "Checking…" : "Log in"}
      </button>
    </form>
  );
}
