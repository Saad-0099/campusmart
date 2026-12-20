import type { Metadata } from "next";
import { Suspense } from "react";
import { ActionForm } from "@/components/action-form";
import { NextField } from "../_components/next-field";
import { login } from "../actions";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <ActionForm action={login}>
      <h1 className="text-2xl font-bold">Log in</h1>
      <label className="block">
        Email
        <input name="email" type="email" autoComplete="email" required className="input" />
      </label>
      <label className="block">
        Password
        <input name="password" type="password" autoComplete="current-password" required className="input" />
      </label>
      <button className="btn w-full">Log in</button>
      <Suspense fallback={<p className="text-sm">No account?</p>}>
        <NextField text="No account?" href="/register" linkText="Register" />
      </Suspense>
    </ActionForm>
  );
}
