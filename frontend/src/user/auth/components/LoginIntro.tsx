const highlights = [
  "Track inventory at a glance",
  "Manage sales and purchases",
  "Keep your team organized",
];

const introSectionClassName =
  "flex min-w-0 items-center justify-center bg-brand-soft px-5 pb-6 pt-16 sm:px-10 sm:py-10 lg:px-12 lg:py-12";
const introContentClassName = "min-w-0 w-full max-w-md";
const logoClassName =
  "h-10 w-10 shrink-0 object-contain sm:h-12 sm:w-12";
const introHeadingClassName =
  "text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-3xl lg:text-4xl";
const highlightsClassName =
  "mt-5 flex flex-col gap-2.5 sm:mt-8 sm:gap-4";
const highlightClassName =
  "flex items-start gap-3 text-sm leading-5 font-medium text-foreground sm:items-center sm:text-base sm:leading-6";
const checkmarkClassName =
  "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface text-brand sm:mt-0";
const footerClassName = "mt-6 text-xs leading-5 text-muted sm:mt-12 sm:text-sm";

export function LoginIntro() {
  return (
    <section
      aria-labelledby="intro-title"
      className={introSectionClassName}
    >
      <div className={introContentClassName}>
        <header className="mb-5 sm:mb-8">
          <div className="mb-6 flex items-center gap-3 sm:mb-12">
            <img
              alt=""
              aria-hidden="true"
              className={logoClassName}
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
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-brand sm:text-sm">
            Your store, in sync
          </p>
          <h2
            id="intro-title"
            className={introHeadingClassName}
          >
            Everything you need to run your store.
          </h2>
        </header>

        <ul className={highlightsClassName}>
          {highlights.map((highlight) => (
            <li key={highlight} className={highlightClassName}>
              <span className={checkmarkClassName}>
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

        <footer className={footerClassName}>
          A clearer view of your business, every day.
        </footer>
      </div>
    </section>
  );
}
