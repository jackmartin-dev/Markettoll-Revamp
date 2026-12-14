import { Children, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { FiCheck, FiChevronDown, FiSearch } from "react-icons/fi";

/** Turns <option> children into {value, label}, so it reads like a native select. */
const fromChildren = (children) =>
  Children.toArray(children).map((option) => {
    const label = [].concat(option.props.children).join("");
    return { value: option.props.value ?? label, label };
  });

/**
 * The one dropdown used across the app. Works like <select>: pass <option>
 * children (or `options`), `value` and `onChange(event)`.
 */
const Select = ({
  children,
  options,
  value,
  onChange,
  placeholder = "Select",
  disabled,
  loading,
  id,
  name,
  className = "",
  "aria-label": ariaLabel,
}) => {
  const items = options || fromChildren(children);
  const [open, setOpen] = useState(false);
  const [own, setOwn] = useState("");
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const button = useRef(null);
  const menu = useRef(null);
  const listId = useId();

  const current = value !== undefined ? value : own;
  // An option with an empty value is the "nothing chosen" hint.
  const hint = items.find((item) => item.value === "");
  const selected = items.find((item) => item.value !== "" && String(item.value) === String(current));
  const searchable = items.length > 8;
  const shown = items.filter(
    (item) => item.value !== "" && item.label.toLowerCase().includes(query.trim().toLowerCase())
  );

  const place = () => {
    const box = button.current?.getBoundingClientRect();
    const list = menu.current;
    if (!box || !list) return;
    const below = window.innerHeight - box.bottom - 12;
    const up = below < 240 && box.top > below;
    const width = Math.max(box.width, 200);
    list.style.width = `${width}px`;
    list.style.left = `${Math.max(8, Math.min(box.left, window.innerWidth - width - 8))}px`;
    list.style.top = up ? "auto" : `${box.bottom + 6}px`;
    list.style.bottom = up ? `${window.innerHeight - box.top + 6}px` : "auto";
    list.style.maxHeight = `${Math.min(320, up ? box.top - 12 : below)}px`;
  };

  const show = () => {
    if (disabled) return;
    setQuery("");
    setActive(Math.max(0, shown.indexOf(selected)));
    setOpen(true);
  };

  const pick = (item) => {
    setOpen(false);
    button.current?.focus();
    setOwn(item.value);
    onChange?.({ target: { value: item.value, name, id }, persist() {}, preventDefault() {} });
  };

  useLayoutEffect(() => {
    const list = menu.current;
    if (!list?.showPopover) return;
    if (open) {
      list.showPopover();
      place();
      list.querySelector("input")?.focus();
      list.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
    } else if (list.matches(":popover-open")) {
      list.hidePopover();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const outside = (event) => {
      if (!menu.current?.contains(event.target) && !button.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [open]);

  useEffect(() => {
    if (open) menu.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const onKeyDown = (event) => {
    if (!open) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        show();
      }
      return;
    }
    const move = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (move) {
      event.preventDefault();
      setActive((i) => Math.max(0, Math.min(shown.length - 1, i + move)));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (shown[active]) pick(shown[active]);
    } else if (event.key === "Escape") {
      // Keep a surrounding dialog open.
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      button.current?.focus();
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div className={`relative w-full min-w-0 ${className}`} onKeyDown={onKeyDown}>
      <button
        ref={button}
        type="button"
        id={id}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : show())}
        className={`flex h-12 w-full items-center justify-between gap-3 rounded-full border bg-white px-5 text-left text-sm transition disabled:cursor-not-allowed disabled:bg-canvas disabled:opacity-60 ${
          open ? "border-brand ring-4 ring-brand/15" : "border-line hover:border-brand/60"
        }`}
      >
        <span className={`truncate ${selected ? "font-medium text-ink" : "text-muted"}`}>
          {loading ? "Loading…" : selected?.label || hint?.label || placeholder}
        </span>
        <FiChevronDown className={`shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <div ref={menu} popover="manual" className="select-menu">
        {searchable && (
          <label className="m-2 flex shrink-0 items-center gap-2 rounded-full bg-canvas px-4 py-2">
            <FiSearch className="shrink-0 text-muted" />
            <input
              type="text"
              aria-label="Search options"
              placeholder="Search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              className="w-full bg-transparent text-sm outline-none"
            />
          </label>
        )}
        <ul id={listId} role="listbox" className="min-h-0 overflow-y-auto overscroll-contain p-1.5">
          {shown.map((item, i) => {
            const isSelected = item === selected;
            return (
              <li key={`${item.value}-${i}`} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  tabIndex={-1}
                  data-active={i === active}
                  onPointerMove={() => setActive(i)}
                  onClick={() => pick(item)}
                  className={`flex w-full items-center justify-between gap-3 rounded-full px-4 py-2.5 text-left text-sm transition-colors ${
                    i === active ? "bg-brand-soft text-brand-deep" : "text-ink"
                  } ${isSelected ? "font-bold" : ""}`}
                >
                  <span className="truncate">{item.label}</span>
                  {isSelected && <FiCheck className="shrink-0 text-brand-deep" />}
                </button>
              </li>
            );
          })}
          {!shown.length && (
            <li className="px-4 py-5 text-center text-sm text-muted">{loading ? "Loading…" : "No matches found"}</li>
          )}
        </ul>
      </div>
    </div>
  );
};

export default Select;
