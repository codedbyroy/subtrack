export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 text-white">
      <div className="mx-auto max-w-6xl">
        <header className="py-8 text-xl font-bold tracking-tight">SubTrack<span className="text-emerald-400">.</span></header>
        <section className="flex min-h-[70vh] max-w-3xl flex-col justify-center py-20">
          <p className="mb-6 text-sm font-semibold uppercase tracking-widest text-emerald-400">Your recurring payments, organized</p>
          <h1 className="text-5xl font-bold leading-tight tracking-tight sm:text-7xl">Stay ahead of every due date.</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300">Keep subscriptions, bills, and mobile recharges in one place. Know what is coming and make room for what matters.</p>
        </section>
      </div>
    </main>
  );
}
