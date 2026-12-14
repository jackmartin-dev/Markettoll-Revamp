/** A radio option drawn as a selectable card. */
const ChoiceCard = ({ name, checked, onSelect, icon: Icon, title, text, children }) => (
  <label
    className={`flex cursor-pointer items-center gap-4 rounded-3xl border bg-white p-4 transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand/20 ${
      checked ? "border-brand bg-brand-soft/60 shadow-card" : "border-line hover:border-brand/60"
    }`}
  >
    <input type="radio" name={name} checked={checked} onChange={onSelect} className="h-5 w-5 shrink-0 accent-brand" />
    {Icon && (
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-canvas text-lg text-brand-deep">
        <Icon />
      </span>
    )}
    <span className="min-w-0 flex-1">
      <span className="block font-bold">{title}</span>
      {text && <span className="block text-sm text-muted">{text}</span>}
    </span>
    {children}
  </label>
);

export default ChoiceCard;
