"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../lib/api";

export default function Home() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    const data = new FormData(event.currentTarget);
    try { const result = await api<{ accessToken: string }>(`/auth/${mode}`, { method: "POST", body: JSON.stringify({ email: data.get("email"), password: data.get("password") }) }); sessionStorage.setItem("accessToken", result.accessToken); sessionStorage.removeItem("offlineDemo"); router.push("/dashboard"); }
    catch (err) { setError(err instanceof Error ? err.message : "Sign in failed"); } finally { setBusy(false); }
  }
  async function demo() {
    setBusy(true); setError("");
    try { const result = await api<{ accessToken: string }>("/auth/demo", { method: "POST" }); sessionStorage.setItem("accessToken", result.accessToken); sessionStorage.removeItem("offlineDemo"); }
    catch (err) { if (!(err instanceof TypeError)) { setError(err instanceof Error ? err.message : "Demo unavailable"); setBusy(false); return; } sessionStorage.removeItem("accessToken"); sessionStorage.setItem("offlineDemo", "true"); sessionStorage.removeItem("demoItems"); }
    router.push("/dashboard");
  }
  return <main className="min-h-screen bg-slate-50 text-slate-900"><nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6"><span className="text-xl font-bold tracking-tight">◈ SubTrack</span><a className="font-semibold text-indigo-700 hover:underline" href="#account">Sign in</a></nav><div className="mx-auto grid max-w-6xl gap-12 px-6 py-12 md:grid-cols-2 md:items-center md:py-24"><section><p className="mb-4 font-semibold text-indigo-700">YOUR MONEY, IN FOCUS</p><h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">Every recurring payment, one clear view.</h1><p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-600">Stay ahead of subscriptions, bills and mobile recharges. Find unused services and see what you really spend.</p><button disabled={busy} onClick={demo} className="mt-8 rounded-xl bg-indigo-700 px-6 py-3 font-semibold text-white hover:bg-indigo-800 disabled:opacity-50">Try Live Demo</button><p className="mt-3 text-sm text-slate-600">No account needed.</p></section><section id="account" className="rounded-2xl bg-white p-8 shadow-lg"><h2 className="text-2xl font-bold">{mode === "login" ? "Welcome back" : "Create your account"}</h2><p className="mt-2 text-slate-600">Keep your recurring payments under control.</p><form onSubmit={signIn} className="mt-6 space-y-4"><label className="block font-medium">Email<input name="email" type="email" required autoComplete="email" className="mt-1 block w-full rounded-lg border border-slate-400 px-3 py-2" /></label><label className="block font-medium">Password<input name="password" type="password" required minLength={8} autoComplete={mode === "login" ? "current-password" : "new-password"} className="mt-1 block w-full rounded-lg border border-slate-400 px-3 py-2" /></label>{error && <p role="alert" className="text-red-700">{error}</p>}<button disabled={busy} className="w-full rounded-lg bg-slate-900 px-4 py-3 font-semibold text-white hover:bg-slate-700 disabled:opacity-50">{mode === "login" ? "Sign In" : "Register"}</button></form><button onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }} className="mt-5 text-sm font-semibold text-indigo-700 hover:underline">{mode === "login" ? "New here? Register" : "Already have an account? Sign in"}</button></section></div></main>;
}
