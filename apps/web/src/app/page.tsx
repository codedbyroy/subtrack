"use client";
import { motion } from "motion/react";
import { BrandMarquee, FloatingBackdrop, HoverSticker, PlayfulMascot, TypewriterText } from "../components/PlayfulMascot";
import { ArrowUpRight } from "lucide-react";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../lib/api";

export default function Home() {
  const router = useRouter(); const [mode, setMode] = useState<"login" | "register">("login"); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError("Please enter a valid email address."); return; }
    if (password.length < 8) { setError("Password must be at least 8 characters."); return; }
    setBusy(true);
    try { const result = await api<{ accessToken: string }>(`/auth/${mode}`, { method: "POST", body: JSON.stringify({ email, password }) }); sessionStorage.setItem("accessToken", result.accessToken); sessionStorage.removeItem("offlineDemo"); router.push("/dashboard"); } catch (err) { setError(err instanceof Error ? err.message : "Sign in failed"); } finally { setBusy(false); }
  }
  async function demo() { setBusy(true); setError(""); try { const result = await api<{ accessToken: string }>("/auth/demo", { method: "POST" }); sessionStorage.setItem("accessToken", result.accessToken); sessionStorage.removeItem("offlineDemo"); } catch (err) { if (!(err instanceof TypeError)) { setError(err instanceof Error ? err.message : "Demo unavailable"); setBusy(false); return; } sessionStorage.removeItem("accessToken"); sessionStorage.setItem("offlineDemo", "true"); sessionStorage.removeItem("demoItems"); } router.push("/dashboard"); }
  const [mascot, setMascot] = useState<"idle" | "happy" | "typing" | "celebrate">("idle");
  return <main className="landing min-h-screen overflow-hidden">
    <FloatingBackdrop /><nav className="shell flex items-center justify-between py-6"><a href="/" className="landing-brand">✳ subtrack<span>.</span></a><a href="#account" className="landing-link">Sign in ↗</a></nav>
    <div className="shell grid min-w-0 items-center gap-6 pb-16 pt-8 lg:min-h-[70vh] lg:grid-cols-2 lg:gap-12">
      <motion.section initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .5 }} className="min-w-0 text-center lg:text-left">
        <span className="landing-tag">✦ YOUR MONEY SIDEKICK</span>
        <h1 className="relative mt-10 text-4xl font-black leading-[1.1] tracking-tight [overflow-wrap:anywhere] sm:text-6xl">Make room for<br /><span className="text-[#a85d32]"><TypewriterText /></span><HoverSticker className="-top-5 left-[5%]">₹649</HoverSticker><HoverSticker className="-top-4 right-[3%] bg-[#ffb1a5]" delay={.4}>7d alert</HoverSticker><HoverSticker className="-bottom-5 left-[8%] bg-[#c6ec9c]" delay={.8}>UPI ⚡</HoverSticker><HoverSticker className="-bottom-5 right-[4%] bg-[#b8d8ff]" delay={1.2}>Split 4x</HoverSticker></h1>
        <p className="mt-8 text-lg text-[#71645b]">All your recurring payments, happily in one place.</p>
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.94 }} transition={{ type: "spring", stiffness: 320, damping: 18 }} disabled={busy} onClick={() => { setMascot("celebrate"); void demo(); }} onMouseEnter={() => setMascot("happy")} onMouseLeave={() => setMascot("idle")} className="squishy landing-cta mt-8">Try Live Demo <ArrowUpRight size={20} /></motion.button>
        {error && <p role="alert" className="alert mt-5">{error}</p>}
      </motion.section>
      <PlayfulMascot state={mascot} />
    </div>
    <BrandMarquee />
    <section id="account" className="shell pb-20"><div className="auth-card mx-auto w-full max-w-md p-6 sm:p-8"><div className="flex items-center justify-between"><div><span className="landing-tag">✦ COME ON IN</span><h2 className="mt-3 text-3xl font-black">{mode === "login" ? "Welcome back!" : "Join the fun!"}</h2></div><PlayfulMascot compact state={mascot} /></div>
      <div className="auth-toggle mt-6" aria-label="Account mode">{(["login", "register"] as const).map(option => <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.94 }} transition={{ type: "spring", stiffness: 320, damping: 18 }} type="button" key={option} aria-pressed={mode === option} onClick={() => { setMode(option); setError(""); setMascot("happy"); }} className="relative flex-1 py-3 font-bold"><span className="relative z-10">{option === "login" ? "Sign in" : "Register"}</span>{mode === option && <motion.span layoutId="auth-toggle" className="auth-toggle-pill" transition={{ type: "spring", stiffness: 420, damping: 30 }} />}</motion.button>)}</div>
      <form onSubmit={signIn} className="mt-6 space-y-4"><label>Email<input name="email" type="email" required autoComplete="email" placeholder="you@example.com" onFocus={() => setMascot("typing")} onChange={() => setMascot("typing")} onBlur={() => setMascot("idle")} /></label><label>Password<input name="password" type="password" required minLength={8} autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder="At least 8 characters" onFocus={() => setMascot("typing")} onChange={() => setMascot("typing")} onBlur={() => setMascot("idle")} /></label>{error && <p role="alert" className="text-sm text-red-700">{error}</p>}<motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.94 }} transition={{ type: "spring", stiffness: 320, damping: 18 }} disabled={busy} className="squishy landing-cta w-full">{busy ? "One moment…" : mode === "login" ? "Sign in" : "Create account"}</motion.button></form>
    </div></section>
  </main>;
}
