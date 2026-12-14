import { FiArrowLeft, FiSidebar } from "react-icons/fi";
import { Link, useLocation } from "react-router-dom";
import { NotificationBell } from "../../notification/components/NotificationBell";
import { ProfileButton } from "../../user/user/profile/components/ProfileButton";
import { ThemeToggle } from "../theme/button/ThemeToggle";

interface NavbarProps {
  sidebarExpanded: boolean;
  onToggleSidebar: () => void;
}

const parentRoutes = [
  { pattern: /^\/products\/[^/]+$/, to: "/products", label: "products" },
  {
    pattern: /^\/inventories\/[^/]+$/,
    to: "/inventories",
    label: "inventories",
  },
  { pattern: /^\/sales\/[^/]+$/, to: "/sales", label: "sales" },
  { pattern: /^\/purchases\/[^/]+$/, to: "/purchases", label: "purchases" },
  { pattern: /^\/users\/[^/]+$/, to: "/users", label: "users" },
  { pattern: /^\/roles\/[^/]+$/, to: "/roles", label: "roles" },
];

export function Navbar({ sidebarExpanded, onToggleSidebar }: NavbarProps) {
  const { pathname } = useLocation();
  const backRoute = parentRoutes.find((route) =>
    route.pattern.test(pathname),
  );
  const positionClass = sidebarExpanded ? "lg:left-[260px]" : "lg:left-[76px]";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b border-border bg-surface px-3 py-2.5 transition-[left] duration-300 ease-in-out sm:px-6 sm:py-3 lg:px-8 ${positionClass}`}
    >
      <nav
        aria-label="User navigation"
        className="flex min-h-11 items-center justify-between gap-2"
      >
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex min-w-0 items-center gap-3 px-1 lg:hidden">
            <img
              alt=""
              aria-hidden="true"
              className="h-11 w-11 shrink-0 object-contain"
              src="/icon.png"
            />
            <div className="min-w-0">
              <p className="truncate text-lg font-bold tracking-tight text-foreground">
                PIMS
              </p>
              <p className="truncate text-xs text-muted">Store workspace</p>
            </div>
          </div>
          <button
            aria-label={sidebarExpanded ? "Collapse sidebar" : "Expand sidebar"}
            aria-expanded={sidebarExpanded}
            className="hidden min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface p-0 text-muted transition duration-150 ease-in-out hover:bg-page hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand lg:inline-flex"
            onClick={onToggleSidebar}
            title={sidebarExpanded ? "Collapse sidebar" : "Expand sidebar"}
            type="button"
          >
            <FiSidebar aria-hidden="true" className="h-5 w-5" />
          </button>
          {backRoute && (
            <Link
              aria-label={`Back to ${backRoute.label}`}
              className="hidden min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-surface p-0 text-muted transition duration-150 ease-in-out hover:bg-page hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand lg:inline-flex"
              title={`Back to ${backRoute.label}`}
              to={backRoute.to}
            >
              <FiArrowLeft aria-hidden="true" className="h-5 w-5" />
            </Link>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <NotificationBell />
          <ThemeToggle />
          <ProfileButton />
        </div>
      </nav>
    </header>
  );
}
