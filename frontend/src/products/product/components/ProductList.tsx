import { FiEye, FiImage, FiShoppingCart } from "react-icons/fi";
import type { Product } from "../types/Product";
import { Link } from "react-router-dom";

interface ProductListProps {
  products: Product[];
  loading: boolean;
  error: unknown;
}

interface ProductItemProps {
  product: Product;
}

function ProductItem({ product }: ProductItemProps) {
  return (
    <tr className="border-t border-border transition hover:bg-page/70">
      <td className="px-3 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          {product.imageUrl ? (
            <img
              className="h-12 w-12 shrink-0 rounded-lg border border-border object-cover"
              src={product.imageUrl}
              alt=""
              width={48}
              height={48}
              loading="lazy"
            />
          ) : (
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-page text-muted">
              <FiImage aria-hidden="true" className="h-5 w-5" />
            </span>
          )}
          <span className="min-w-0 break-words text-sm font-medium text-foreground">
            {product.productName}
          </span>
        </div>
      </td>
      <td className="break-words px-3 py-4 text-sm text-muted sm:px-6">
        {product.categoryName}
      </td>
      <td className="whitespace-nowrap px-3 py-4 text-sm text-foreground sm:px-6">
        {product.sellingPrice}
      </td>
      <td className="px-3 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-foreground transition hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            type="button"
            title="Add to Cart"
          >
            <FiShoppingCart aria-hidden="true" className="h-4 w-4" />
          </button>
          <Link
            aria-label={`View details for ${product.productName}`}
            className="inline-flex min-h-9 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-brand/30 bg-brand-soft px-3 py-2 text-sm font-medium text-brand transition hover:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            to={`/products/${product.id}`}
            title="View Product Details"
          >
            <FiEye aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </td>
    </tr>
  );
}

export function ProductList({ products, loading, error }: ProductListProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[52rem] table-fixed border-collapse text-left">
        <thead className="bg-page/70">
          <tr>
            <th
              className="w-64 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
              scope="col"
            >
              Product
            </th>
            <th
              className="w-36 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
              scope="col"
            >
              Category
            </th>
            <th
              className="w-36 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
              scope="col"
            >
              Selling price
            </th>
            <th
              className="w-48 px-3 py-3 text-right text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
              scope="col"
            >
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {loading && (
            <tr className="border-t border-border">
              <td
                className="px-4 py-8 text-center text-sm text-muted sm:px-6"
                colSpan={4}
              >
                Loading products...
              </td>
            </tr>
          )}
          {!loading && Boolean(error) && (
            <tr className="border-t border-border">
              <td
                className="px-4 py-8 text-center text-sm text-danger sm:px-6"
                colSpan={4}
              >
                Failed to load products.
              </td>
            </tr>
          )}
          {!loading && !error && products.length === 0 && (
            <tr className="border-t border-border">
              <td
                className="px-4 py-8 text-center text-sm text-muted sm:px-6"
                colSpan={4}
              >
                No products found.
              </td>
            </tr>
          )}
          {!loading &&
            !error &&
            products.map((product) => (
              <ProductItem key={product.id} product={product} />
            ))}
        </tbody>
      </table>
    </div>
  );
}
