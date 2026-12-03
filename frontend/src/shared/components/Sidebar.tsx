import { NavLink } from "react-router-dom";
import {
  FaBoxes,
  FaBoxOpen,
  FaShoppingCart,
  FaTags,
  FaTachometerAlt,
  FaTruck,
  FaUser,
  FaUserShield,
  FaUsers,
} from "react-icons/fa";

const menus = [
  { label: "Dashboard", path: "/dashboard", icon: FaTachometerAlt },
  { label: "Products", path: "/products", icon: FaBoxOpen },
  { label: "Categories", path: "/categories", icon: FaTags },
  { label: "Inventory", path: "/inventories", icon: FaBoxes },
  { label: "Sales", path: "/sales", icon: FaShoppingCart },
  { label: "Purchases", path: "/purchases", icon: FaTruck },
  { label: "Users", path: "/users", icon: FaUsers },
  { label: "Profile", path: "/profile", icon: FaUser },
  { label: "Roles", path: "/roles", icon: FaUserShield },
  { label: "Permissions", path: "/permissions", icon: FaTags },
];

export function Sidebar() {
  return (
    <aside className="border-b border-border bg-surface lg:h-screen lg:border-b-0 lg:border-r">
      <div className="flex flex-col gap-6 px-4 py-4 sm:px-6 lg:h-full lg:px-5 lg:py-6">
        <div className="flex items-center gap-4 px-1">
          <img
            alt=""
            aria-hidden="true"
            className="h-13 w-13 shrink-0 object-contain"
            src="/icon.png"
          />
          <div className="min-w-0">
            <p className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              PIMS
            </p>
            <p className="text-sm text-muted">Store workspace</p>
          </div>
        </div>

        <div aria-hidden="true" className="h-px bg-border" />

        <nav aria-label="Main navigation" className="min-w-0">
          <ul className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
            {menus.map((menu) => {
              return (
                <li key={menu.path}>
                  <NavLink
                    to={menu.path}
                    className={({ isActive }) =>
                      `flex shrink-0 cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition duration-150 ease-in-out focus:outline-none lg:w-full ${
                        isActive
                          ? "bg-brand text-on-brand shadow-sm"
                          : "text-muted hover:bg-page hover:text-foreground"
                      }`
                    }
                  >
                    {() => {
                      const Icon = menu.icon;
                      return (
                        <>
                          <Icon
                            aria-hidden="true"
                            className="h-5 w-5 shrink-0"
                          />
                          <span>{menu.label}</span>
                        </>
                      );
                    }}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </aside>
  );
}
