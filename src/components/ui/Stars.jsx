import { IoIosStar } from "react-icons/io";

const row = [0, 1, 2, 3, 4];

/** Five stars filled to the average, to the decimal: 4.5 fills four and a half. */
const Stars = ({ average = 0, className = "text-xs", base = "text-line", fill = "text-amber-400" }) => (
  <span className={`relative inline-flex ${base} ${className}`} aria-hidden="true">
    {row.map((i) => (
      <IoIosStar key={i} />
    ))}
    <span
      className={`absolute inset-y-0 left-0 flex overflow-hidden ${fill}`}
      style={{ width: `${Math.min(100, (average / 5) * 100)}%` }}
    >
      {row.map((i) => (
        <IoIosStar key={i} className="shrink-0" />
      ))}
    </span>
  </span>
);

export default Stars;
