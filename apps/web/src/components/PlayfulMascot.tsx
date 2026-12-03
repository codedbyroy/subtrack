"use client";

import { useEffect, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

export type MascotState = "idle" | "happy" | "typing" | "celebrate";

export function PlayfulMascot({ state = "idle", compact = false }: { state?: MascotState; compact?: boolean }) {
  const reduced = useReducedMotion();
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [playful, setPlayful] = useState(false);
  useEffect(() => {
    if (reduced) return;
    const move = (event: PointerEvent) => setPointer({ x: (event.clientX / window.innerWidth - .5) * 6, y: (event.clientY / window.innerHeight - .5) * 5 });
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [reduced]);
  const cheering = playful || state === "happy" || state === "celebrate";
  return <div className={`relative mx-auto shrink-0 ${compact ? "h-20 w-20" : "h-72 w-full max-w-md sm:h-96"}`} aria-hidden="true">
    <motion.div className="absolute inset-[8%] flex items-center justify-center" onHoverStart={() => setPlayful(true)} onHoverEnd={() => setPlayful(false)} onTapStart={() => setPlayful(true)} onTap={() => setPlayful(false)} onTapCancel={() => setPlayful(false)}
      animate={reduced ? {} : cheering ? { y: [0, -18, 0], scaleX: [1, .94, 1.06, 1], scaleY: [1, 1.08, .94, 1], rotate: [0, -4, 4, 0] } : { y: [0, -7, 0], rotate: state === "typing" ? -6 : 0 }}
      transition={cheering ? { duration: .6, repeat: Infinity } : { y: { duration: 3, repeat: Infinity, ease: "easeInOut" }, rotate: { duration: .3 } }}>
      <svg viewBox="0 0 240 220" className="h-full w-full overflow-visible" fill="none">
        <defs><linearGradient id={compact ? "copper-small" : "copper"} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f9bd78"/><stop offset=".55" stopColor="#c77742"/><stop offset="1" stopColor="#8b482f"/></linearGradient></defs>
        <ellipse cx="120" cy="205" rx="65" ry="8" fill="#342823" opacity=".16" />
        <path d="M84 177l-8 20m80-20 8 20" stroke="#352b29" strokeWidth="9" strokeLinecap="round" />
        <motion.g animate={reduced ? {} : { rotate: cheering ? [0, -22, 8, -22, 0] : 0 }} transition={{ duration: .7, repeat: cheering ? Infinity : 0 }} style={{ originX: "52px", originY: "115px" }}><path d="M54 115 Q26 118 25 91" stroke="#352b29" strokeWidth="10" strokeLinecap="round"/><circle cx="25" cy="88" r="9" fill="#eaa06b" stroke="#352b29" strokeWidth="4"/></motion.g>
        <motion.g animate={reduced ? {} : { rotate: cheering ? [0, 24, -8, 24, 0] : 0 }} transition={{ duration: .7, repeat: cheering ? Infinity : 0 }} style={{ originX: "186px", originY: "115px" }}><path d="M184 115 Q213 118 215 91" stroke="#352b29" strokeWidth="10" strokeLinecap="round"/><circle cx="215" cy="88" r="9" fill="#eaa06b" stroke="#352b29" strokeWidth="4"/></motion.g>
        <path d="M120 48V31" stroke="#70412e" strokeWidth="6" strokeLinecap="round"/><circle cx="120" cy="22" r="19" fill="#ffd76a" opacity=".3"/><circle cx="120" cy="22" r="13" fill="#ffd76a" stroke="#70412e" strokeWidth="4"/><text x="120" y="28" textAnchor="middle" fontSize="17" fontWeight="bold" fill="#8b482f">₹</text>
        <rect x="48" y="48" width="144" height="134" rx="34" fill={`url(#${compact ? "copper-small" : "copper"})`} stroke="#352b29" strokeWidth="6"/>
        <path d="M52 88h136v52c0 22-16 38-37 38H89c-21 0-37-16-37-38V88Z" fill="#302a2c"/><path d="M53 88h134" stroke="#352b29" strokeWidth="6"/>
        <rect x="169" y="119" width="31" height="24" rx="9" fill="#d78b54" stroke="#352b29" strokeWidth="4"/><circle cx="184" cy="131" r="3" fill="#352b29"/>
        <motion.g animate={reduced ? {} : { scaleY: [1, 1, .12, 1, 1] }} transition={{ duration: 4.3, times: [0, .87, .9, .94, 1], repeat: Infinity }} style={{ originY: "111px" }}>
          <circle cx="94" cy="110" r="15" fill="#fff9eb"/><circle cx="145" cy="110" r="15" fill="#fff9eb"/>
          <g transform={`translate(${pointer.x} ${state === "typing" ? 3 : pointer.y})`}><circle cx="94" cy="110" r="8" fill="#241d20"/><circle cx="145" cy="110" r="8" fill="#241d20"/><circle cx="97" cy="107" r="3" fill="white"/><circle cx="148" cy="107" r="3" fill="white"/></g>
        </motion.g>
        <ellipse cx="72" cy="133" rx="10" ry="6" fill="#f48c88" opacity=".8"/><ellipse cx="165" cy="133" rx="10" ry="6" fill="#f48c88" opacity=".8"/>
        {state === "typing" && !cheering ? <circle cx="120" cy="140" r="5" fill="#ffd3ac"/> : <path d={cheering ? "M105 138 Q120 160 135 138 Z" : "M109 138 Q120 148 131 138"} fill={cheering ? "#ffd3ac" : "none"} stroke="#ffd3ac" strokeWidth="4" strokeLinecap="round"/>}
        {cheering && !reduced && [[30,50],[205,45],[35,160],[207,165]].map(([x,y], i) => <motion.text key={i} x={x} y={y} fill="#ffbd54" fontSize="22" animate={{ y: [y, y - 14, y], opacity: [.4, 1, .4], scale: [.7, 1.2, .7] }} transition={{ duration: 1.1, delay: i * .15, repeat: Infinity }}>✦</motion.text>)}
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
