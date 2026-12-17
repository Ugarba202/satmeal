export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-20">
      <section className="w-full max-w-3xl rounded-3xl border border-border bg-card p-8 shadow-sm sm:p-12">
        <div className="mb-8 flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-10 items-center justify-center rounded-xl bg-primary font-bold text-primary-foreground"
          >
            S
          </span>
          <p className="font-semibold tracking-tight">SatsPerks</p>
        </div>
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-primary">
          Student rewards
        </p>
        <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          Everyday benefits for campus life.
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">
          CampusPass, student offers, and sponsored essentials, with SatsMeal
          retained as part of the experience.
        </p>
        <div className="mt-8 h-1.5 w-20 rounded-full bg-bitcoin" />
      </section>
    </main>
  )
}
