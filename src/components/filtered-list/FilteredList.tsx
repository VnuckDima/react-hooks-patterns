import { useDeferredValue, useState, useTransition } from "react";
import "./filtered-list.css";

export interface ListItem {
  id: string;
  name: string;
  category: string;
  description: string;
}

interface FilteredListProps {
  items: ListItem[];
}

export function FilteredList({ items }: FilteredListProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const deferredQuery = useDeferredValue(query);
  const deferredCategory = useDeferredValue(category);
  const [isPending, startTransition] = useTransition();

  const categories = ["all", ...new Set(items.map((item) => item.category))];

  const normalizedQuery = deferredQuery.trim().toLowerCase();
  const filteredItems = items.filter((item) => {
    const matchesCategory = deferredCategory === "all" || item.category === deferredCategory;
    const matchesQuery =
      normalizedQuery.length === 0 ||
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.description.toLowerCase().includes(normalizedQuery) ||
      item.category.toLowerCase().includes(normalizedQuery);
    return matchesCategory && matchesQuery;
  });

  const isStale = query !== deferredQuery || category !== deferredCategory || isPending;

  return (
    <div className="filtered-list">
      <div className="filtered-list-controls">
        <div className="filtered-list-field">
          <label className="field-label" htmlFor="catalog-search">
            Filter items
          </label>
          <input
            id="catalog-search"
            className="combobox-input"
            type="search"
            value={query}
            placeholder="Type to filter..."
            onChange={(event) => {
              const nextValue = event.target.value;
              startTransition(() => {
                setQuery(nextValue);
              });
            }}
          />
        </div>

        <div className="filtered-list-field">
          <label className="field-label" htmlFor="catalog-category">
            Category
          </label>
          <select
            id="catalog-category"
            className="combobox-input"
            value={category}
            onChange={(event) => {
              const nextValue = event.target.value;
              startTransition(() => {
                setCategory(nextValue);
              });
            }}
          >
            {categories.map((option) => (
              <option key={option} value={option}>
                {option === "all" ? "All categories" : option}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="filtered-list-meta" aria-live="polite">
        <span className="status-pill">
          Showing <strong>{filteredItems.length}</strong> of {items.length}
        </span>
        <span className="status-pill">
          Status: <strong>{isStale ? "Updating list..." : "Up to date"}</strong>
        </span>
      </div>

      <ul className="filtered-list-grid" aria-label="Filtered items">
        {filteredItems.map((item) => (
          <li key={item.id} className="filtered-list-card">
            <p className="filtered-list-category">{item.category}</p>
            <h3 className="filtered-list-name">{item.name}</h3>
            <p className="filtered-list-description">{item.description}</p>
          </li>
        ))}
      </ul>
      {filteredItems.length === 0 ? (
        <p className="filtered-list-empty" role="status">
          No items match the current filters.
        </p>
      ) : null}
    </div>
  );
}
