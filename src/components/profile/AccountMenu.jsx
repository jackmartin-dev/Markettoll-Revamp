import { Link } from "react-router-dom";
import { FiChevronRight } from "react-icons/fi";
import { useAccountGroups } from "./accountLinks";

const Row = ({ Icon, label, value, to, state, href, onClick, danger }) => {
  const inner = (
    <>
      <span
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-lg ${
          danger ? "bg-red-50 text-sale" : "bg-brand-soft text-brand-deep"
        }`}
      >
        <Icon />
      </span>
      <span className={`flex-1 text-[15px] font-medium ${danger ? "text-sale" : ""}`}>{label}</span>
      {value && <span className="max-w-[40%] truncate text-sm text-muted">{value}</span>}
      <FiChevronRight className="shrink-0 text-muted" />
    </>
  );
  const style = "flex w-full items-center gap-3 px-3 py-3 text-left active:bg-canvas";

  if (to) {
    return (
      <Link to={to} state={state} className={style}>
        {inner}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={style}>
        {inner}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className={style}>
      {inner}
    </button>
  );
};

const Group = ({ title, rows }) => (
  <section>
    <h2 className="mb-1.5 px-3 text-sm font-bold text-muted">{title}</h2>
    <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">
      {rows.map((row) => (
        <li key={row.label}>
          <Row {...row} />
        </li>
      ))}
    </ul>
  </section>
);

/** Phone version of the account menu: everything the web header and footer offer. */
const AccountMenu = () => {
  const groups = useAccountGroups();

  return (
    <div className="space-y-5">
      {groups.map(([title, rows]) => (
        <Group key={title} title={title} rows={rows} />
      ))}
      <p className="pb-2 text-center text-xs text-muted">
        <a href="mailto:info@markettoll.com">info@markettoll.com</a>
        <span className="mx-2">|</span>
        <a href="tel:833-770-2446">833-770-2446</a>
      </p>
    </div>
  );
};

export default AccountMenu;
