import { useEffect, useRef, useState } from "react";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
import "./FilterBar.css";

// Horizontal row of category chips with scroll arrows, like YouTube's home page.
const FilterBar = ({ categories, active, onSelect }) => {
  const rowRef = useRef(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const updateArrows = () => {
    const el = rowRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 0);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  };

  useEffect(() => {
    updateArrows();
    window.addEventListener("resize", updateArrows);
    return () => window.removeEventListener("resize", updateArrows);
  }, [categories]);

  const scrollBy = (dx) => rowRef.current?.scrollBy({ left: dx, behavior: "smooth" });

  return (
    <div className="filter-bar">
      {canLeft && (
        <button className="chip-arrow left" onClick={() => scrollBy(-300)} aria-label="Scroll left">
          <MdChevronLeft />
        </button>
      )}
      <div className="chip-row" ref={rowRef} onScroll={updateArrows}>
        {["All", ...categories].map((cat) => (
          <button
            key={cat}
            className={`chip ${active === cat ? "active" : ""}`}
            onClick={() => onSelect(cat)}
          >
            {cat}
          </button>
        ))}
      </div>
      {canRight && (
        <button className="chip-arrow right" onClick={() => scrollBy(300)} aria-label="Scroll right">
          <MdChevronRight />
        </button>
      )}
    </div>
  );
};

export default FilterBar;
