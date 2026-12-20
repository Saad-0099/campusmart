import type { Metadata } from "next";
import { Suspense } from "react";
import { ActionForm } from "@/components/action-form";
import { NextField } from "../_components/next-field";
import { register } from "../actions";

export const metadata: Metadata = { title: "Register" };

export default function RegisterPage() {
  return (
    <ActionForm action={register}>
      <h1 className="text-2xl font-bold">Create an account</h1>
      <label className="block">
        Name
        <input name="name" autoComplete="name" required minLength={2} maxLength={50} className="input" />
      </label>
      <label className="block">
        Email
        <input name="email" type="email" autoComplete="email" required className="input" />
      </label>
      <label className="block">
        Password (at least 8 characters)
        <input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} className="input" />
      </label>
      <label className="block">
        I want to
        <select name="role" className="input">
          <option value="buyer">Buy</option>
          <option value="vendor">Sell</option>
        </select>
      </label>
      <button className="btn w-full">Register</button>
      <Suspense fallback={<p className="text-sm">Have an account?</p>}>
        <NextField text="Have an account?" href="/login" linkText="Log in" />
      </Suspense>
    </ActionForm>
  );
}
