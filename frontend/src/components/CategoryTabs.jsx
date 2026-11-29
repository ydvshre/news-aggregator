import React from "react";

const CATEGORIES = ["Tech", "Finance", "Global", "Sports"];

export default function CategoryTabs({ activeCategory, onSelect }) {
  return (
    <nav
      aria-label="News categories"
      style={{
        position: "sticky",
        top: 0,
        zIndex: 20,
        background: "#ffffff",
        borderBottom: "1px solid #e5e7eb",
        padding: "12px 20px",
        display: "flex",
        gap: "10px",
        overflowX: "auto"
      }}
    >
      {CATEGORIES.map((category) => {
        const isActive = category === activeCategory;
        return (
          <button
            key={category}
            type="button"
            onClick={() => onSelect(category)}
            style={{
              padding: "8px 16px",
              borderRadius: "999px",
              border: isActive ? "1px solid #111827" : "1px solid #d1d5db",
              background: isActive ? "#111827" : "#f9fafb",
              color: isActive ? "#ffffff" : "#111827",
              fontWeight: 600,
              cursor: "pointer",
              whiteSpace: "nowrap"
            }}
          >
            {category}
          </button>
        );
      })}
    </nav>
  );
}