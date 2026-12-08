import { useState } from "react";
import { FiLoader, FiSearch, FiX } from "react-icons/fi";

interface PurchaseSearchFormProps {
  searching?: boolean;
  onSearch: (productName: string) => void;
  onClear: () => void;
}

export function PurchaseSearchForm({
  searching = false,
  onSearch,
  onClear,
}: PurchaseSearchFormProps) {
  const [productName, setProductName] = useState("");

  return (
    <form
      className="flex w-full flex-col gap-3 sm:flex-row sm:items-center"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(productName.trim());
      }}
      role="search"
      aria-busy={searching}
    >
      <input
        id="purchase-search-product-name"
        aria-label="Search purchases by product name"
        type="text"
        placeholder="Search by product name..."
        value={productName}
        onChange={(event) => setProductName(event.target.value)}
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
        className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-foreground transition duration-150 ease-in-out hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:min-h-12 sm:w-auto sm:py-3 sm:text-sm"
        type="button"
        onClick={() => {
          setProductName("");
          onClear();
        }}
      >
        <FiX aria-hidden="true" className="h-4 w-4" />
        Clear
      </button>
    </form>
  );
}
