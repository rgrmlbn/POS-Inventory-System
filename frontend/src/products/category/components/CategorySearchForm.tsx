import { useState } from "react";
import { FiLoader, FiSearch, FiX } from "react-icons/fi";

interface CategorySearchFormProps {
  searching?: boolean;
  onSearch: (categoryName: string) => void;
  onClear: () => void;
}

export function CategorySearchForm({
  searching = false,
  onSearch,
  onClear,
}: CategorySearchFormProps) {
  const [categoryName, setCategoryName] = useState("");

  return (
    <form
      className="flex w-full flex-col gap-3 sm:flex-row sm:items-center"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(categoryName.trim());
      }}
      role="search"
      aria-busy={searching}
    >
      <input
        aria-label="Search categories by name"
        type="text"
        placeholder="Search by category name..."
        value={categoryName}
        onChange={(event) => setCategoryName(event.target.value)}
        className="min-h-11 w-full min-w-0 flex-1 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-xs text-foreground outline-none transition duration-150 ease-in-out placeholder:text-muted/70 focus:border-brand focus:ring-4 focus:ring-brand/15 sm:min-h-12 sm:py-3 sm:text-sm"
      />
      <button
        className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-on-brand shadow-sm transition duration-150 ease-in-out hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 sm:min-h-12 sm:w-auto sm:py-3 sm:text-sm"
        type="submit"
        disabled={searching}
      >
        {searching ? (
          <FiLoader aria-hidden="true" className="h-4 w-4 animate-spin" />
        ) : (
          <FiSearch aria-hidden="true" className="h-4 w-4" />
        )}
        {searching ? "Searching..." : "Search"}
      </button>
      <button
        className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-foreground transition duration-150 ease-in-out hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70 sm:min-h-12 sm:w-auto sm:py-3 sm:text-sm"
        type="button"
        disabled={searching}
        onClick={() => {
          setCategoryName("");
          onClear();
        }}
      >
        <FiX aria-hidden="true" className="h-4 w-4" />
        Clear
      </button>
    </form>
  );
}