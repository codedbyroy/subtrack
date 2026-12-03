"use client";

import { useEffect, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Bell, Clapperboard, IndianRupee, Zap } from "lucide-react";

export type MascotState = "idle" | "happy" | "typing" | "celebrate";

export function PlayfulMascot({ state = "idle", compact = false }: { state?: MascotState; compact?: boolean }) {
  const reduced = useReducedMotion();
  const spring = { type: "spring" as const, stiffness: 420, damping: 14 };
  const stickers = [
    { Icon: IndianRupee, className: "left-[2%] top-[18%] bg-[#ffd76a] text-[#58360c]", delay: 0 },
    { Icon: Bell, className: "right-[1%] top-[12%] bg-[#ffb1a5] text-[#6f2e35]", delay: .4 },
    { Icon: Clapperboard, className: "bottom-[12%] left-[3%] bg-[#b8d8ff] text-[#284d79]", delay: .8 },
    { Icon: Zap, className: "bottom-[17%] right-[2%] bg-[#c6ec9c] text-[#365a29]", delay: 1.2 },
  ];
  return <div className={`relative mx-auto ${compact ? "h-20 w-20" : "h-72 w-full max-w-md sm:h-96"}`} aria-hidden="true">
    {!compact && stickers.map(({ Icon, className, delay }) => <motion.div key={delay} className={`absolute z-10 flex h-14 w-14 items-center justify-center rounded-2xl border-[3px] border-[#352b29] shadow-[0_5px_0_#352b29] sm:h-16 sm:w-16 ${className}`} animate={reduced ? {} : { y: [0, -10, 0], rotate: [-5, 5, -5] }} transition={{ duration: 3, delay, repeat: Infinity, ease: "easeInOut" }} whileHover={reduced ? {} : { scale: 1.15, rotate: 15 }}><Icon size={28} strokeWidth={2.5} /></motion.div>)}
    <motion.div className="absolute inset-[12%] flex items-center justify-center" animate={reduced ? {} : { y: state === "celebrate" ? [0, -22, 0] : [0, -10, 0], scale: [1, 1.035, 1], rotate: state === "typing" ? -5 : state === "happy" ? 5 : 0 }} transition={state === "celebrate" ? { duration: .45, repeat: Infinity } : { y: { duration: 3, repeat: Infinity, ease: "easeInOut" }, rotate: spring }} whileHover={reduced ? {} : { rotate: 360, y: -25, scale: 1.08, transition: { duration: .7 } }} whileTap={reduced ? {} : { rotate: 360, y: -35, scale: 1.12, transition: { duration: .5 } }}>
      <svg viewBox="0 0 240 220" className="h-full w-full overflow-visible" fill="none">
        <ellipse cx="120" cy="200" rx="76" ry="10" fill="#342823" opacity=".14" />
        <path d="M45 88c-15-5-24 5-21 18M195 88c15-5 24 5 21 18M80 174l-9 19M160 174l9 19" stroke="#352b29" strokeWidth="8" strokeLinecap="round" />
        <rect x="44" y="45" width="152" height="132" rx="38" fill="#e99034" stroke="#352b29" strokeWidth="6" />
        <path d="M47 85h146v54c0 21-17 38-38 38H84c-20 0-37-17-37-38V85Z" fill="#ffc45f" />
        <path d="M47 85h146" stroke="#352b29" strokeWidth="6" />
        <rect x="157" y="101" width="48" height="34" rx="14" fill="#ffad4a" stroke="#352b29" strokeWidth="6" /><circle cx="181" cy="118" r="4" fill="#352b29" />
        <motion.g animate={reduced ? {} : { scaleY: [1, 1, .08, 1, 1] }} transition={{ duration: 4, times: [0, .88, .91, .94, 1], repeat: Infinity }} style={{ originY: "110px" }}><ellipse cx="92" cy="110" rx="6" ry="9" fill="#352b29" /><ellipse cx="133" cy="110" rx="6" ry="9" fill="#352b29" /></motion.g>
        <circle cx="76" cy="125" r="8" fill="#f38e82" opacity=".7" /><circle cx="146" cy="125" r="8" fill="#f38e82" opacity=".7" />
        {state === "typing" ? <circle cx="112" cy="132" r="5" fill="#352b29" /> : <path d={state === "happy" || state === "celebrate" ? "M101 130 Q112 148 124 130" : "M102 130 Q112 139 123 130"} stroke="#352b29" strokeWidth="5" strokeLinecap="round" />}
        <path d="M77 44c3-19 19-30 37-30 19 0 35 11 38 30" fill="#ffe18b" stroke="#352b29" strokeWidth="6" /><path d="M113 22v17m-7-13h12m-12 5h9" stroke="#b87025" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </motion.div>
  </div>;
}


const words = ["subscriptions.", "mobile recharges.", "utility bills.", "shared plans."];

export function TypewriterText() {
  const reduced = useReducedMotion();
  const [word, setWord] = useState(0);
  const [length, setLength] = useState(0);
  const [deleting, setDeleting] = useState(false);
  useEffect(() => {
    if (reduced) return;
    const full = length === words[word].length;
    const timer = window.setTimeout(() => {
      if (full && !deleting) setDeleting(true);
      else if (deleting && length === 0) { setDeleting(false); setWord((word + 1) % words.length); }
      else setLength(length + (deleting ? -1 : 1));
    }, full && !deleting ? 1400 : deleting ? 45 : 90);
    return () => window.clearTimeout(timer);
  }, [word, length, deleting, reduced]);
  return <span><span className="sr-only">subscriptions, mobile recharges, utility bills, and shared plans.</span><span aria-hidden="true">{reduced ? words[0] : words[word].slice(0, length)}<motion.span className="ml-1 inline-block text-[#b66a36]" animate={reduced ? {} : { opacity: [1, 0, 1] }} transition={{ duration: .8, repeat: Infinity }}>▏</motion.span></span></span>;
}

export function HoverSticker({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduced = useReducedMotion();
  return <motion.span aria-hidden="true" className={`absolute z-10 inline-flex whitespace-nowrap rounded-full border-2 border-[#744630] bg-[#ffd59a] px-2 py-1 text-xs font-black leading-none text-[#633c2b] shadow-[0_3px_0_#a45e36] ${className}`} animate={reduced ? {} : { y: [0, -5, 0], rotate: [-5, -2, -5] }} transition={{ y: { duration: 3, delay, repeat: Infinity, ease: "easeInOut" }, rotate: { duration: 3, delay, repeat: Infinity, ease: "easeInOut" }, default: { type: "spring", stiffness: 420, damping: 14 } }} whileHover={reduced ? {} : { scale: 1.22, rotate: 12, y: -4 }}>{children}</motion.span>;
}

export function FloatingBackdrop() {
  const reduced = useReducedMotion();
  const stickers = ["₹", "⚡", "🔔", "🎬"];
  return <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
    {["left-[-8%] top-[5%] bg-amber-500/10", "right-[-8%] top-[35%] bg-orange-500/10", "left-[30%] bottom-[-15%] bg-amber-600/10"].map((position, i) => <motion.div key={position} className={`absolute h-80 w-80 rounded-full blur-3xl ${position}`} animate={reduced ? {} : { x: [0, 45, 0], y: [0, -35, 0], scale: [1, 1.15, 1] }} transition={{ duration: 12 + i * 3, repeat: Infinity, ease: "easeInOut" }} />)}
    {stickers.map((sticker, i) => <motion.span key={sticker} className="absolute flex h-10 w-10 items-center justify-center rounded-xl border-2 border-amber-700/20 bg-amber-300/20 text-xl shadow-lg" style={{ left: `${12 + i * 24}%`, top: `${18 + (i % 2) * 48}%` }} animate={reduced ? {} : { y: [0, -25, 0], rotate: [-10, 10, -10] }} transition={{ duration: 5 + i, repeat: Infinity, ease: "easeInOut" }}>{sticker}</motion.span>)}
  </div>;
}
export function BrandMarquee() {
  const brands = ["Netflix ₹649", "Jio ₹299", "Swiggy One ₹149", "BESCOM ₹1,450", "Airtel Wi-Fi ₹799", "Spotify ₹119"];
  return <div className="brand-marquee relative overflow-hidden border-y border-[#e8dccb] py-4" aria-label={brands.join(", ")}>
    <style>{`@keyframes brand-scroll { to { transform: translateX(-50%); } } .brand-track { animation: brand-scroll 28s linear infinite; } .brand-marquee:hover .brand-track { animation-play-state: paused; } @media (prefers-reduced-motion: reduce) { .brand-track { animation: none; } }`}</style>
    <div aria-hidden="true" className="brand-track flex w-max">{[0, 1].map(copy => <div key={copy} className="flex shrink-0 items-center">{brands.map(brand => <span key={brand} className="mx-3 rounded-full border-2 border-[#e8dccb] bg-white/70 px-5 py-2 text-sm font-bold text-[#805338]">✦ {brand}</span>)}</div>)}</div>
  </div>;
}
