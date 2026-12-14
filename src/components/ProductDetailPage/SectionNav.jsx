import { useEffect, useState } from "react";

/** Pinned jump links that underline whichever section is being read. */
const SectionNav = ({ sections }) => {
  const [active, setActive] = useState(sections[0][0]);

  useEffect(() => {
    const onScroll = () => {
      let current = sections[0][0];
      for (const [id] of sections) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top < 220) current = id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav aria-label="Product sections" className="sticky top-0 z-20 mt-8 flex gap-6 border-b border-line bg-white max-lg:-mx-4 max-lg:px-4 lg:top-20 lg:mt-12 lg:gap-8">
      {sections.map(([id, label]) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={active === id ? "true" : undefined}
          className={`relative py-4 text-sm font-bold transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:bg-brand-deep after:transition-transform after:duration-300 ${
            active === id ? "text-ink after:scale-x-100" : "text-muted after:scale-x-0 hover:text-ink"
          }`}
        >
          {label}
        </a>
      ))}
    </nav>
  );
};

export default SectionNav;
