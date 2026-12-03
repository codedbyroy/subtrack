"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { createAvatar } from "@dicebear/core";
import { thumbs } from "@dicebear/collection";

export type MascotState = "idle" | "happy" | "typing" | "celebrate";

const mascotSeeds: Record<MascotState, string> = {
  idle: "SubTrack-Buddy-Idle",
  typing: "SubTrack-Buddy-Focus",
  happy: "SubTrack-Buddy-Happy",
  celebrate: "SubTrack-Buddy-Party",
};

export function PlayfulMascot({ state = "idle", compact = false }: { state?: MascotState; compact?: boolean }) {
  const reduced = useReducedMotion();
  const [playful, setPlayful] = useState(false);
  const cheering = playful || state === "happy" || state === "celebrate";
  const activeState: MascotState = playful ? "celebrate" : state;
  const avatarUri = useMemo(
    () =>
      createAvatar(thumbs, {
        seed: mascotSeeds[activeState],
        size: compact ? 80 : 280,
        radius: 50,
        backgroundColor: ["f59e0b", "ea580c", "fbbf24"],
        backgroundType: ["gradientLinear"],
      }).toDataUri(),
    [activeState, compact]
  );

  return (
    <div className={`relative mx-auto flex shrink-0 items-center justify-center ${compact ? "h-16 w-16" : "h-64 w-64 sm:h-80 sm:w-80"}`} aria-hidden="true">
      <div className="absolute inset-4 rounded-full bg-amber-500/20 blur-2xl" />
      <motion.div
        className="relative flex h-full w-full cursor-pointer items-center justify-center"
        onHoverStart={() => setPlayful(true)}
        onHoverEnd={() => setPlayful(false)}
        onTapStart={() => setPlayful(true)}
        onTap={() => setPlayful(false)}
        onTapCancel={() => setPlayful(false)}
        animate={
          reduced
            ? {}
            : cheering
              ? { y: [0, -16, 0], scaleX: [1, 0.94, 1.06, 1], scaleY: [1, 1.08, 0.94, 1], rotate: [0, -5, 5, 0] }
              : { y: [0, -8, 0], rotate: state === "typing" ? [-3, 3, -3] : [0, 1.5, 0, -1.5, 0] }
        }
        transition={cheering ? { duration: 0.6, repeat: Infinity } : { duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
      >
        <img
          src={avatarUri}
          alt=""
          className="h-[84%] w-[84%] rounded-full border-2 border-amber-300/40 shadow-[0_18px_45px_rgba(234,88,12,0.35)]"
        />
        {cheering && !reduced && (
          <>
            <motion.span className="absolute top-2 left-3 text-xl text-amber-300" animate={{ y: [0, -12, 0], scale: [0.8, 1.25, 0.8] }} transition={{ duration: 1, repeat: Infinity }}>✦</motion.span>
            <motion.span className="absolute right-3 bottom-4 text-xl text-orange-300" animate={{ y: [0, -12, 0], scale: [0.8, 1.25, 0.8] }} transition={{ duration: 1, delay: 0.25, repeat: Infinity }}>✦</motion.span>
          </>
        )}
      </motion.div>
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
