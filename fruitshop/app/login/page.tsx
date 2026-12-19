"use client";

import { useActionState } from "react";
import { login } from "./actions";

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, undefined);

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <form
        action={action}
        className="w-full max-w-sm space-y-4 rounded-xl border p-6 shadow-sm"
      >
        <h1 className="text-2xl font-bold">ورود به پنل مدیریت</h1>

        <div className="space-y-1">
          <label htmlFor="email" className="text-sm">ایمیل</label>
          <input
            id="email"
            name="email"
            type="email"
            required
            dir="ltr"
            className="w-full rounded border px-3 py-2"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="password" className="text-sm">رمز عبور</label>
          <input
            id="password"
            name="password"
            type="password"
            required
            dir="ltr"
            className="w-full rounded border px-3 py-2"
          />
        </div>

        {state?.error && (
          <p className="text-sm text-red-600">{state.error}</p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded bg-green-600 py-2 text-white disabled:opacity-50"
        >
          {pending ? "در حال ورود..." : "ورود"}
        </button>
      </form>
    </main>
  );
}