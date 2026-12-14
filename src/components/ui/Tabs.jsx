import SlidingTabs from "./SlidingTabs";

/** Pill-shaped tab bar with the gliding highlight; the one tab style in the app. */
const Tabs = ({ items, value, onChange, label }) => (
  <div className="scrollbar-hide inline-flex max-w-full overflow-x-auto rounded-full border border-line bg-white p-1 shadow-card">
    <SlidingTabs label={label} value={value} onChange={onChange} items={items} itemClassName="px-6 py-2.5" />
  </div>
);

export default Tabs;
