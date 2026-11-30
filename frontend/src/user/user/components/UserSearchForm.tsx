import { useState } from "react";

interface UserSearchFormProps {
  onSearch: (name: string) => void;
  onClear: () => void;
}

export function UserSearchForm({ onSearch, onClear }: UserSearchFormProps) {
  const [name, setName] = useState("");

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(name.trim());
      }}
    >
      <input
        type="search"
        placeholder="Search by name..."
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <button type="submit">Search</button>
      <button
        type="button"
        onClick={() => {
          setName("");
          onClear();
        }}
      >
        Clear
      </button>
    </form>
  );
}
