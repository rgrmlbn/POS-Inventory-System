import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import type { IconType } from "react-icons";
import {
  FaBoxes,
  FaBoxOpen,
  FaChevronDown,
  FaClipboardList,
  FaCog,
  FaShoppingCart,
  FaTags,
  FaTachometerAlt,
  FaTruck,
  FaUser,
  FaUserShield,
} from "react-icons/fa";

const processMenus = [
  { label: "Products", path: "/products", icon: FaBoxOpen },
  { label: "Categories", path: "/categories", icon: FaTags },
  { label: "Inventory", path: "/inventories", icon: FaBoxes },
  { label: "Sales", path: "/sales", icon: FaShoppingCart },
  { label: "Purchases", path: "/purchases", icon: FaTruck },
];

const settingsMenus = [
  { label: "Profile", path: "/profile", icon: FaUser },
  { label: "Users", path: "/users", icon: FaUser },
  { label: "Roles", path: "/roles", icon: FaUserShield },
  { label: "Permissions", path: "/permissions", icon: FaTags },
];

interface MenuItem {
  label: string;
  path: string;
  icon: IconType;
}

interface MenuLinksProps {
  menus: MenuItem[];
  compact?: boolean;
  onNavigate?: () => void;
}

function isMenuActive(pathname: string, menus: MenuItem[]) {
  return menus.some(
    (menu) => pathname === menu.path || pathname.startsWith(`${menu.path}/`),
  );
}

function getLinkClass(
  isActive: boolean,
  compact: boolean,
  activeClass = "bg-brand text-on-brand shadow-sm",
) {
  return `flex items-center gap-3 rounded-lg ${
    compact ? "px-3 py-2 text-xs" : "px-3 py-2.5 text-sm"
  } font-medium transition duration-150 ease-in-out focus:outline-none ${
    isActive ? activeClass : "text-muted hover:bg-page hover:text-foreground"
  }`;
}

function MenuLinks({ menus, compact = false, onNavigate }: MenuLinksProps) {
  return (
    <ul className={`flex flex-col ${compact ? "gap-1" : "gap-2 pl-4"}`}>
      {menus.map((menu) => {
        const Icon = menu.icon;

        return (
          <li key={menu.path}>
            <NavLink
              to={menu.path}
              onClick={onNavigate}
              className={({ isActive }) =>
                getLinkClass(isActive, compact, "text-brand")
              }
            >
              <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{menu.label}</span>
            </NavLink>
          </li>
        );
      })}
    </ul>
  );
}

type MobileMenu = "process" | "settings" | null;

export function Sidebar() {
  const { pathname } = useLocation();
  const processActive = isMenuActive(pathname, processMenus);
  const settingsActive = isMenuActive(pathname, settingsMenus);
  const [showProcess, setShowProcess] = useState(processActive);
  const [showSettings, setShowSettings] = useState(settingsActive);
  const [mobileMenu, setMobileMenu] = useState<MobileMenu>(null);

  function toggleMobileMenu(menu: Exclude<MobileMenu, null>) {
    setMobileMenu(mobileMenu === menu ? null : menu);
  }

  return (
    <aside className="border-border bg-surface lg:h-screen lg:border-r">
      <div className="flex items-center gap-3 border-b border-border px-4 py-4 lg:hidden">
        <img
          alt=""
          aria-hidden="true"
          className="h-8 w-8 shrink-0 object-contain"
          src="/icon.png"
        />
        <div className="min-w-0">
          <p className="text-base font-bold tracking-tight text-foreground">
            PIMS
          </p>
          <p className="text-xs leading-tight text-muted">Store workspace</p>
        </div>
      </div>

      <div className="hidden flex-col gap-6 px-4 py-4 lg:flex lg:h-full lg:px-5 lg:py-6">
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
          <ul className="flex flex-col gap-3">
            <li>
              <NavLink
                to="/dashboard"
                className={({ isActive }) => getLinkClass(isActive, false)}
              >
                <FaTachometerAlt
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0"
                />
                <span>Dashboard</span>
              </NavLink>
            </li>
            <li>
              <button
                aria-controls="desktop-process-links"
                aria-expanded={showProcess}
                className={`${getLinkClass(
                  processActive || showProcess,
                  false,
                )} w-full text-left`}
                onClick={() => setShowProcess(!showProcess)}
                type="button"
              >
                <FaClipboardList
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0"
                />
                <span className="flex-1">Process</span>
                <FaChevronDown
                  aria-hidden="true"
                  className={`h-3 w-3 transition-transform ${
                    showProcess ? "rotate-180" : ""
                  }`}
                />
              </button>
              {showProcess && (
                <div id="desktop-process-links" className="mt-2">
                  <MenuLinks menus={processMenus} />
                </div>
              )}
            </li>
            <li>
              <button
                aria-controls="desktop-settings-links"
                aria-expanded={showSettings}
                className={`${getLinkClass(
                  settingsActive || showSettings,
                  false,
                )} w-full text-left`}
                onClick={() => setShowSettings(!showSettings)}
                type="button"
              >
                <FaCog aria-hidden="true" className="h-5 w-5 shrink-0" />
                <span className="flex-1">Settings</span>
                <FaChevronDown
                  aria-hidden="true"
                  className={`h-3 w-3 transition-transform ${
                    showSettings ? "rotate-180" : ""
                  }`}
                />
              </button>
              {showSettings && (
                <div id="desktop-settings-links" className="mt-2">
                  <MenuLinks menus={settingsMenus} />
                </div>
              )}
            </li>
          </ul>
        </nav>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-surface px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgb(15_23_42_/_0.08)] lg:hidden"
      >
        {mobileMenu && (
          <div
            className="absolute inset-x-3 bottom-full mb-2 max-h-[60vh] overflow-y-auto rounded-xl border border-border bg-surface p-2 shadow-lg"
            id={`mobile-${mobileMenu}-links`}
          >
            <MenuLinks
              menus={mobileMenu === "process" ? processMenus : settingsMenus}
              compact
              onNavigate={() => setMobileMenu(null)}
            />
          </div>
        )}
        <ul className="mx-auto flex max-w-lg items-stretch justify-around">
          <li className="flex-1">
            <NavLink
              to="/dashboard"
              onClick={() => setMobileMenu(null)}
              className={({ isActive }) =>
                `flex min-h-14 flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium transition-colors ${
                  isActive ? "text-brand" : "text-muted"
                }`
              }
            >
              <FaTachometerAlt aria-hidden="true" className="h-5 w-5" />
              <span>Dashboard</span>
            </NavLink>
          </li>
          <li className="flex-1">
            <button
              aria-controls="mobile-process-links"
              aria-expanded={mobileMenu === "process"}
              className={`flex min-h-14 w-full flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium transition-colors ${
                processActive || mobileMenu === "process"
                  ? "text-brand"
                  : "text-muted"
              }`}
              onClick={() => toggleMobileMenu("process")}
              type="button"
            >
              <FaClipboardList aria-hidden="true" className="h-5 w-5" />
              <span>Process</span>
            </button>
          </li>
          <li className="flex-1">
            <button
              aria-controls="mobile-settings-links"
              aria-expanded={mobileMenu === "settings"}
              className={`flex min-h-14 w-full flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium transition-colors ${
                settingsActive || mobileMenu === "settings"
                  ? "text-brand"
                  : "text-muted"
              }`}
              onClick={() => toggleMobileMenu("settings")}
              type="button"
            >
              <FaCog aria-hidden="true" className="h-5 w-5" />
              <span>Settings</span>
            </button>
          </li>
        </ul>
      </nav>
    </aside>
  );
}
