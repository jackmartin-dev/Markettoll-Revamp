/** What a page shows when there is nothing yet, with an optional next step. */
const EmptyState = ({ icon: Icon, title, text, children }) => (
  <div className="mt-6 flex flex-col items-center rounded-3xl border border-dashed border-line bg-white/60 px-6 py-14 text-center">
    {Icon && (
      <span className="grid h-16 w-16 place-items-center rounded-full bg-brand-soft text-2xl text-brand-deep">
        <Icon />
      </span>
    )}
    <h3 className="mt-4 text-lg font-bold">{title}</h3>
    {text && <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>}
    {children && <div className="mt-5">{children}</div>}
  </div>
);

export default EmptyState;
