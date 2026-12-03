"use client";

import { useEffect, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

export type MascotState = "idle" | "happy" | "typing" | "celebrate";

const cards = [
  { name: "Netflix 4K", tag: "Split 4 ways", amount: "₹162", due: "Due in 4d", accent: "from-amber-500/30 to-orange-600/20", dot: "bg-amber-400" },
  { name: "Jio 299", tag: "28-day cycle", amount: "₹299", due: "7d alert on", accent: "from-orange-500/25 to-rose-500/20", dot: "bg-orange-400" },
  { name: "BESCOM Power", tag: "UPI ready ⚡", amount: "₹1,450", due: "Auto-tracked", accent: "from-emerald-500/25 to-amber-500/20", dot: "bg-emerald-400" },
];

export function PlayfulMascot({ state = "idle", compact = false }: { state?: MascotState; compact?: boolean }) {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);

  if (compact) {
    return (
      <motion.div
        className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-amber-400/30 bg-gradient-to-br from-amber-500/20 to-orange-600/20 text-amber-300 shadow-[0_0_24px_rgba(245,158,11,0.25)]"
        animate={reduced ? {} : { scale: state === "celebrate" ? [1, 1.15, 1] : [1, 1.04, 1] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        aria-hidden="true"
      >
        <span className="text-lg font-black">₹</span>
      </motion.div>
    );
  }

  return (
    <div className="relative mx-auto flex h-72 w-full max-w-sm items-center justify-center sm:h-80" aria-hidden="true">
      <motion.div
        className="absolute h-52 w-52 rounded-full bg-amber-500/20 blur-3xl"
        animate={reduced ? {} : { scale: state === "typing" ? 1.15 : [1, 1.12, 1], opacity: [0.45, 0.8, 0.45] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="relative h-56 w-full">
        {cards.map((card, i) => {
          const offset = (i - active + cards.length) % cards.length;
          const isFront = offset === 0;
          return (
            <motion.button
              type="button"
              key={card.name}
              onClick={() => setActive((active + 1) % cards.length)}
              className={`absolute inset-x-4 top-6 rounded-2xl border border-white/15 bg-gradient-to-br ${card.accent} bg-[#141418]/95 p-5 text-left shadow-2xl backdrop-blur-md transition-colors hover:border-amber-400/50`}
              animate={
                reduced
                  ? {}
                  : {
                      y: offset * 18 + (isFront ? -6 : 0),
                      scale: 1 - offset * 0.06,
                      rotate: offset === 0 ? 0 : offset === 1 ? -3 : 3,
                      zIndex: cards.length - offset,
                      opacity: 1 - offset * 0.18,
                    }
              }
              whileHover={reduced ? {} : { y: offset * 18 - 10, scale: 1.02 - offset * 0.05 }}
              transition={{ type: "spring", stiffness: 320, damping: 22 }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${card.dot}`} />
                  <span className="text-sm font-bold text-stone-100">{card.name}</span>
                </div>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-200">{card.tag}</span>
              </div>
              <div className="mt-5 flex items-end justify-between">
                <span className="text-3xl font-extrabold tracking-tight text-white tabular-nums">{card.amount}</span>
                <span className="text-xs text-stone-300">{card.due}</span>
              </div>
              <p className="mt-3 text-[11px] text-stone-400">Click card to cycle stack ↻</p>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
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
