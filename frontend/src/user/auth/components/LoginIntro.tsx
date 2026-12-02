const highlights = [
  "Track inventory at a glance",
  "Manage sales and purchases",
  "Keep your team organized",
];

export function LoginIntro() {
  return (
    <section
      aria-labelledby="intro-title"
      className="flex min-w-0 items-center justify-center bg-brand-soft px-6 pb-8 pt-14 sm:px-10 sm:pb-10 sm:pt-14 lg:px-12 lg:pb-12 lg:pt-14"
    >
      <div className="w-full max-w-md">
        <header className="mb-6 sm:mb-8">
          <div className="mb-8 flex items-center gap-3 sm:mb-12">
            <img
              alt=""
              aria-hidden="true"
              className="h-10 w-10 shrink-0 object-contain sm:h-12 sm:w-12"
              src="/icon.png"
            />
            <div className="min-w-0">
              <p className="text-lg font-bold tracking-wide text-foreground sm:text-xl">
                PIMS
              </p>
              <p className="mt-1 text-xs font-semibold leading-snug text-muted sm:text-sm">
                Point of Sale and Inventory Management System
              </p>
            </div>
          </div>
          <p className="mb-3 text-sm font-bold uppercase tracking-wider text-brand">
            Your store, in sync
          </p>
          <h2
            id="intro-title"
            className="text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-3xl lg:text-4xl"
          >
            Everything you need to run your store.
          </h2>
        </header>

        <ul className="mt-6 flex flex-col gap-3 sm:mt-8 sm:gap-4">
          {highlights.map((highlight) => (
            <li
              key={highlight}
              className="flex items-center gap-3 text-sm font-medium text-foreground"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface text-brand">
                <svg
                  aria-hidden="true"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m5 12 4 4L19 6"
                  />
                </svg>
              </span>
              {highlight}
            </li>
          ))}
        </ul>

        <footer className="mt-8 text-xs text-muted sm:mt-12">
          A clearer view of your business, every day.
        </footer>
      </div>
    </section>
  );
}
