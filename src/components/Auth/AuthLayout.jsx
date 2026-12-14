import { Link } from "react-router-dom";
import { FiBriefcase, FiHome, FiShoppingBag, FiTool } from "react-icons/fi";
import BackButton from "../ui/BackButton";
import { useDrop } from "./useDrop";

// Listed top to bottom; the lowest one is dropped first, as a real pile builds.
const ways = [
  { Icon: FiShoppingBag, name: "Products", line: "Delivery or self pickup", x: 0, tilt: -3, delay: 0.55, spin: -16 },
  { Icon: FiTool, name: "Services", line: "Book help near you", x: 40, tilt: 2, delay: 0.3, spin: 14 },
  { Icon: FiBriefcase, name: "Jobs", line: "Post work or find it", x: 12, tilt: -1, delay: 0.05, spin: -11 },
];

const WayCard = ({ Icon, name, line, ...motion }) => {
  const [ref, style] = useDrop(motion);
  return (
    <li ref={ref} style={style} className="flex items-center gap-4 rounded-3xl border border-white/20 bg-white/10 p-4 backdrop-blur-md">
      <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white text-2xl text-brand-deep">
        <Icon />
      </span>
      <span>
        <span className="block text-lg font-bold">{name}</span>
        <span className="block text-sm text-white/75">{line}</span>
      </span>
    </li>
  );
};

const WayPill = ({ Icon, name, ...motion }) => {
  const [ref, style] = useDrop({ ...motion, x: 0 });
  return (
    <li ref={ref} style={style} className="flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-bold text-brand-deep shadow-float">
      <Icon className="text-base" /> {name}
    </li>
  );
};

/** Form on the left, what you can do on Markettoll on the right. */
const AuthLayout = ({ title, text, back, children }) => (
  <div className="shell grid gap-8 max-lg:!px-0 lg:min-h-[calc(100dvh-80px)] lg:grid-cols-[1fr_1.05fr] lg:py-6">
    <div className="flex flex-col max-lg:min-h-dvh">
      {/* Phones get a photo header with the form on a sheet pulled up over it. */}
      <div className="relative h-52 shrink-0 overflow-hidden bg-brand-night lg:hidden">
        <img src="/auth-bg.jpg" alt="" className="h-full w-full object-cover grayscale-[35%]" />
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-brand-night/90 to-brand-deep/70" />
        <div className={`absolute left-4 right-4 top-[calc(12px+env(safe-area-inset-top))] flex items-center justify-between gap-3 ${back ? "pl-14" : ""}`}>
          <Link to="/" aria-label="Markettoll home">
            <img src="/logo-white.png" alt="Markettoll" className="h-11 w-14 object-contain" />
          </Link>
          <Link to="/" className="flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-4 py-2 text-sm font-bold text-white backdrop-blur-md">
            <FiHome /> Home
          </Link>
        </div>
        <ul aria-label="What you can do" className="absolute bottom-10 left-5 right-5 flex justify-center gap-2">
          {ways.map((way) => (
            <WayPill key={way.name} {...way} />
          ))}
        </ul>
      </div>

      <div className="flex items-center gap-3 max-lg:absolute max-lg:left-4 max-lg:top-[calc(12px+env(safe-area-inset-top))]">
        {back && <BackButton {...(typeof back === "function" ? { onClick: back } : { to: back })} />}
        <Link to="/" className="btn-secondary ml-auto max-lg:!hidden">
          <FiHome /> Go to Markettoll
        </Link>
      </div>

      <div className="enter m-auto w-full max-w-[440px] py-6 max-lg:relative max-lg:-mt-6 max-lg:max-w-none max-lg:flex-1 max-lg:rounded-t-[28px] max-lg:bg-white max-lg:px-5">
        <h1 className="text-3xl font-black tracking-tight lg:text-[40px] lg:leading-[44px]">{title}</h1>
        {text && <p className="mt-2 text-muted">{text}</p>}
        <div className="mt-7">{children}</div>
      </div>
    </div>

    <aside className="relative hidden overflow-hidden rounded-[36px] bg-brand-night p-12 text-white lg:flex lg:flex-col lg:justify-between">
      <img src="/auth-bg.jpg" alt="" className="absolute inset-0 h-full w-full object-cover grayscale-[35%]" />
      {/* Dulls the photo so the text and cards stay readable. */}
      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-brand-night/90 via-brand-night/75 to-brand-deep/60" />
      <p className="relative max-w-md text-[44px] font-black leading-[1.08] tracking-tight">
        Buy it, sell it or get it done, close to home.
      </p>
      <ul className="relative mt-10 max-w-sm space-y-4">
        {ways.map((way) => (
          <WayCard key={way.name} {...way} />
        ))}
      </ul>
    </aside>
  </div>
);

export default AuthLayout;
