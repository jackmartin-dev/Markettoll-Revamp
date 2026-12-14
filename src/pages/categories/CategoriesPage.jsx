import { useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { FiArrowUpRight, FiSearch } from "react-icons/fi";
import { AuthContext } from "../../context/authContext";
import { BASE_URL } from "../../api/api";
import SmartImage, { orderedImages } from "../../components/ui/SmartImage";

const categoryPath = (name) => `/home/categories/${encodeURIComponent(name)}`;

// Each category gets its own colour block, so the page reads as a set of places
// to go and not as another grid of products.
const TONES = [
  {
    card: "bg-gradient-to-br from-brand-night to-brand-deep text-white",
    soft: "text-white/70",
    chip: "bg-white/15 text-white hover:bg-white hover:text-brand-deep",
    arrow: "bg-white text-brand-deep",
    ring: "border-white/10",
  },
  {
    card: "bg-gradient-to-br from-[#D6F0FD] to-[#EEF8FE] text-ink",
    soft: "text-muted",
    chip: "bg-white text-ink hover:bg-brand-deep hover:text-white",
    arrow: "bg-brand-deep text-white",
    ring: "border-brand/10",
  },
  {
    card: "bg-gradient-to-br from-brand to-[#0066CB] text-white",
    soft: "text-white/75",
    chip: "bg-white/20 text-white hover:bg-white hover:text-brand-deep",
    arrow: "bg-white text-brand-deep",
    ring: "border-white/15",
  },
  {
    card: "bg-white text-ink ring-1 ring-line",
    soft: "text-muted",
    chip: "bg-canvas text-ink hover:bg-brand-deep hover:text-white",
    arrow: "bg-brand-soft text-brand-deep",
    ring: "border-brand-soft",
  },
];

// Column spans out of 12, row by row. Every row adds up, so there are no holes.
const ROWS = [[7, 5], [4, 4, 4], [5, 7], [6, 6]];
const SPAN = {
  4: "xl:col-span-4",
  5: "xl:col-span-5",
  6: "xl:col-span-6",
  7: "xl:col-span-7",
  12: "xl:col-span-12",
};
const LAST_ROW = { 1: [12], 2: [6, 6], 3: [4, 4, 4] };

const spansFor = (count) => {
  const spans = [];
  for (let row = 0; spans.length < count; row += 1) {
    const pattern = ROWS[row % ROWS.length];
    const left = count - spans.length;
    spans.push(...(left >= pattern.length ? pattern : LAST_ROW[left]));
  }
  return spans;
};

const FAN = [
  "-translate-x-[92%] -rotate-12 group-hover:-translate-x-[108%] group-hover:-rotate-[16deg]",
  "z-10 -translate-x-1/2 -translate-y-2 group-hover:-translate-y-4",
  "-translate-x-[8%] rotate-12 group-hover:translate-x-[8%] group-hover:rotate-[16deg]",
];

/** Three photos held like a hand of cards; they spread when the card is hovered. */
const PhotoFan = ({ photos, loading }) => (
  <div aria-hidden="true" className="relative h-full w-full">
    {[1, 0, 2].map((photo, slot) => (
      <span
        key={slot}
        className={`absolute bottom-1 left-1/2 aspect-[4/5] h-[86%] max-h-36 overflow-hidden rounded-2xl border-4 border-white bg-canvas shadow-float transition-transform duration-500 ease-out motion-reduce:transition-none ${FAN[slot]}`}
      >
        {loading && <span className="shimmer absolute inset-0" />}
        {photos[photo] && <SmartImage src={photos[photo]} />}
      </span>
    ))}
  </div>
);

const CategoryTile = ({ category, tone, span }) => {
  const ref = useRef(null);
  const [preview, setPreview] = useState(null);
  const [open, setOpen] = useState(false);

  // Ask for a preview only when the tile is about to be seen.
  useEffect(() => {
    let cancelled = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        axios
          .get(
            `${BASE_URL}/users/home-screen-searched-products?name=&category=${encodeURIComponent(
              category.name
            )}&subCategory=&page=1&limit=3`
          )
          .then((res) => !cancelled && setPreview(res?.data?.data || {}))
          .catch(() => !cancelled && setPreview({}));
      },
      { rootMargin: "300px" }
    );
    observer.observe(ref.current);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [category.name]);

  const photos = (preview?.products || []).map((p) => orderedImages(p.images)[0]).filter(Boolean);
  const total = preview?.totalProducts;
  const subs = category.subCategories || [];
  const shownSubs = open ? subs : subs.slice(0, 5);
  const wide = span >= 6;

  return (
    <article
      ref={ref}
      className={`group relative flex flex-col overflow-hidden rounded-[28px] p-4 sm:p-5 ${tone.card} ${SPAN[span]}`}
    >
      <span aria-hidden="true" className={`pointer-events-none absolute -right-14 -top-16 h-52 w-52 rounded-full border-[26px] ${tone.ring}`} />

      <Link to={categoryPath(category.name)} className="relative flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="break-words text-2xl font-black leading-tight tracking-tight lg:text-[28px]">
            {category.name}
          </h2>
          <p className={`mt-0.5 h-5 text-sm font-medium ${tone.soft}`}>
            {total !== undefined && `${total.toLocaleString("en-US")} ${total === 1 ? "item" : "items"}`}
          </p>
        </div>
        <span
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-xl transition-transform group-hover:rotate-45 motion-reduce:transform-none ${tone.arrow}`}
        >
          <FiArrowUpRight />
        </span>
      </Link>

      <div className={`relative flex flex-1 flex-col ${wide ? "sm:flex-row sm:items-end sm:gap-4" : ""}`}>
        <Link
          to={categoryPath(category.name)}
          tabIndex={-1}
          aria-hidden="true"
          className={`my-3 block h-32 sm:h-40 ${wide ? "sm:order-2 sm:mb-0 sm:w-1/2" : ""}`}
        >
          <PhotoFan photos={photos} loading={!preview} />
        </Link>

        <ul className={`flex flex-wrap content-end gap-2 ${wide ? "sm:flex-1" : "mt-auto"}`}>
          {shownSubs.map((item) => (
            <li key={item._id || item.name}>
              <Link
                to={`${categoryPath(category.name)}?subCategory=${encodeURIComponent(item.name)}`}
                className={`block rounded-full px-3 py-1.5 text-xs font-bold transition ${tone.chip}`}
              >
                {item.name}
              </Link>
            </li>
          ))}
          {subs.length > 5 && (
            <li>
              <button
                type="button"
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                className="rounded-full border border-current px-3 py-1.5 text-xs font-bold opacity-80 hover:opacity-100"
              >
                {open ? "Show less" : `+${subs.length - 5} more`}
              </button>
            </li>
          )}
        </ul>
      </div>
    </article>
  );
};

const CategoriesPage = () => {
  const [categories, setCategories] = useState(null);
  const [query, setQuery] = useState("");
  const { user } = useContext(AuthContext);

  useEffect(() => {
    axios
      .get(`${BASE_URL}/users/product-categories`, {
        headers: { Authorization: `Bearer ${user?.token}` },
      })
      .then((res) => setCategories(res?.data?.data || []))
      .catch((error) => {
        console.error("API error >>>", error);
        setCategories([]);
      });
  }, []);

  const term = query.trim().toLowerCase();
  const shown = categories?.filter((category) =>
    [category.name, ...(category.subCategories || []).map((s) => s.name)].some((name) =>
      name?.toLowerCase().includes(term)
    )
  );
  const spans = spansFor(shown?.length || 0);
  const grid = "grid gap-3 md:grid-cols-2 lg:gap-4 xl:grid-cols-12";

  return (
    <div className="shell min-h-[70vh] py-4 lg:py-6">
      <label className="relative mb-4 block w-full max-w-md">
        <FiSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
        <span className="sr-only">Find a category</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Find a category, e.g. skincare"
          className="field !rounded-full !py-3.5 !pl-11 shadow-card"
        />
      </label>

      {!categories ? (
        <div className={grid} role="status" aria-label="Loading">
          {spansFor(5).map((span, i) => (
            <span key={i} className={`shimmer block h-72 rounded-[28px] ${SPAN[span]}`} />
          ))}
        </div>
      ) : shown.length ? (
        <div className={grid}>
          {shown.map((category, i) => (
            <CategoryTile
              key={category._id || category.name}
              category={category}
              // A category keeps its colour when the list is filtered.
              tone={TONES[categories.indexOf(category) % TONES.length]}
              span={spans[i]}
            />
          ))}
        </div>
      ) : (
        <p className="py-16 text-center text-muted">
          No category matches “{query}”. Try the search bar at the top to look for items.
        </p>
      )}
    </div>
  );
};

export default CategoriesPage;
