// components/CategoryList.tsx
import { FiEdit2 } from "react-icons/fi";
import type { Category } from "../types/Category";
import { CategoryDeleteButton } from "../button/CategoryDeleteButton";
import { TableSkeleton } from "../../../shared/components/TableSkeleton";

interface CategoryListProps {
  categories: Category[];
  loading: boolean;
  error: unknown;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
  canEditCategory: boolean;
  canDeleteCategory: boolean;
}

interface CategoryItemProps {
  category: Category;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
  canEditCategory: boolean;
  canDeleteCategory: boolean;
}

function CategoryItem({
  category,
  onEdit,
  onDelete,
  canEditCategory,
  canDeleteCategory,
}: CategoryItemProps) {
  return (
    <tr className="border-t border-border transition hover:bg-page/70">
      <td className="break-words px-3 py-4 text-sm font-medium text-foreground sm:px-6">
        <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand uppercase">
          {category.categoryName}
        </span>
      </td>
      <td className="whitespace-nowrap px-3 py-4 sm:px-6">
        <div className="flex items-center justify-end gap-2">
          {canEditCategory && (
            <button
              className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-border bg-surface px-3.5 py-2 text-sm font-medium text-foreground transition hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70"
              type="button"
              title="Edit Category"
              onClick={() => onEdit(category)}
            >
              <FiEdit2 aria-hidden="true" className="h-4 w-4" />
            </button>
          )}
          {canDeleteCategory && (
            <CategoryDeleteButton
              categoryName={category.categoryName}
              onDelete={() => onDelete(category)}
            />
          )}
        </div>
      </td>
    </tr>
  );
}

export function CategoryList({
  categories,
  loading,
  error,
  onEdit,
  onDelete,
  canEditCategory,
  canDeleteCategory,
}: CategoryListProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[32rem] table-fixed border-collapse text-left">
        <thead className="bg-page/70">
          <tr>
            <th
              className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
              scope="col"
            >
              Category
            </th>
            <th
              className="w-64 px-3 py-3 text-right text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
              scope="col"
            >
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {loading && (
            <TableSkeleton columnCount={2} label="Loading categories..." />
          )}
          {!loading && Boolean(error) && (
            <tr className="border-t border-border">
              <td
                className="px-4 py-8 text-center text-sm text-danger sm:px-6"
                colSpan={2}
              >
                Failed to load categories.
              </td>
            </tr>
          )}
          {!loading && !error && categories.length === 0 && (
            <tr className="border-t border-border">
              <td
                className="px-4 py-8 text-center text-sm text-muted sm:px-6"
                colSpan={2}
              >
                No categories found.
              </td>
            </tr>
          )}
          {!loading &&
            !error &&
            categories.map((category) => (
              <CategoryItem
                key={category.id}
                category={category}
                onEdit={onEdit}
                onDelete={onDelete}
                canEditCategory={canEditCategory}
                canDeleteCategory={canDeleteCategory}
              />
            ))}
        </tbody>
      </table>
    </div>
  );
}
