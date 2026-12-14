import BackButton from "./BackButton";

/**
 * The full-width blue band at the top of a page. It stays where it is while the
 * rounded sheet below it (.page-sheet) scrolls up and covers it.
 *
 * On phones a plain heading is set large under the back button, with the page's
 * icon beside it. With `children` (the profile pages) it stays on one row.
 */
const Hero = ({ title, subtitle, Icon, back, onBack, actions, children, className = "" }) => (
  <div data-recede className={`hero text-white ${className}`}>
    {/* Decoration is clipped on its own layer so menus in the hero are not. */}
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <span className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.22),transparent)]" />
      <span className="absolute -left-24 -bottom-28 h-64 w-64 rounded-full border-[30px] border-white/[0.06]" />
      <span className="absolute right-40 top-10 h-28 w-28 rounded-full border-[14px] border-white/[0.06] max-lg:hidden" />
      {Icon && <Icon className="absolute -bottom-3 right-[8%] text-[150px] text-white/10 max-lg:hidden" />}
    </span>

    <div className={`shell relative pt-[calc(12px+env(safe-area-inset-top))] lg:pb-14 lg:pt-7 ${children ? "pb-10" : "pb-12"}`}>
      <div
        className={
          children
            ? "flex min-h-11 items-center gap-3 lg:gap-5"
            : "grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-4 lg:flex lg:gap-5"
        }
      >
        {back !== false && (
          <BackButton
            to={back}
            onClick={onBack}
            className={`!border-white/30 !bg-white/15 !text-white !shadow-none backdrop-blur-md hover:!bg-white hover:!text-brand-deep ${
              children ? "" : "col-span-2 justify-self-start"
            }`}
          />
        )}
        <div className="min-w-0 lg:flex-1">
          {title && (
            <h1
              className={`font-black tracking-tight lg:text-[36px] lg:leading-[44px] ${
                children ? "truncate text-xl" : "text-[28px] leading-8 [overflow-wrap:anywhere]"
              }`}
            >
              {title}
            </h1>
          )}
          {subtitle && <p className="mt-1 text-sm leading-5 text-white/75 lg:mt-0 lg:text-base">{subtitle}</p>}
        </div>
        {Icon && !children && (
          <span
            aria-hidden="true"
            className="col-start-2 grid h-16 w-16 rotate-6 place-items-center rounded-3xl border border-white/30 bg-white/15 text-3xl shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_16px_30px_-16px_rgba(0,0,0,0.6)] backdrop-blur-md lg:hidden"
          >
            <Icon />
          </span>
        )}
        {actions}
      </div>
      {children}
    </div>
  </div>
);

export default Hero;
