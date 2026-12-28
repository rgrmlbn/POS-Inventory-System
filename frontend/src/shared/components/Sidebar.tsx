import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import type { IconType } from "react-icons";
import {
  FaBoxes,
  FaBoxOpen,
  FaChevronDown,
  FaClipboardList,
  FaCog,
  FaFileAlt,
  FaShoppingCart,
  FaTags,
  FaTachometerAlt,
  FaTruck,
  FaUser,
  FaUserShield,
  FaUsers,
} from "react-icons/fa";
import { useUserPermissionQuery } from "../../user/permission/hooks/get/useUserPermissionQuery";

const processMenus = [
  {
    label: "Products",
    path: "/products",
    icon: FaBoxOpen,
    permission: "PRODUCT_READ",
  },
  {
    label: "Categories",
    path: "/categories",
    icon: FaTags,
    permission: "CATEGORY_READ",
  },
  {
    label: "Inventory",
    path: "/inventories",
    icon: FaBoxes,
    permission: "INVENTORY_READ",
  },
  {
    label: "Sales",
    path: "/sales",
    icon: FaShoppingCart,
    permission: "SALE_READ",
  },
  {
    label: "Purchases",
    path: "/purchases",
    icon: FaTruck,
    permission: "PURCHASE_READ",
  },
  {
    label: "Reports",
    path: "/reports",
    icon: FaFileAlt,
    permission: "REPORT_READ",
  },
];

const settingsMenus = [
  { label: "Profile", path: "/profile", icon: FaUser },
  { label: "Users", path: "/users", icon: FaUsers, permission: "USER_READ" },
  {
    label: "Roles",
    path: "/roles",
    icon: FaUserShield,
    permission: "ROLE_READ",
  },
  {
    label: "Permissions",
    path: "/permissions",
    icon: FaTags,
    permission: "PERMISSION_READ",
  },
];

interface MenuItem {
  label: string;
  path: string;
  icon: IconType;
  permission?: string;
  permissions?: string[];
}

interface MenuLinksProps {
  menus: MenuItem[];
  compact?: boolean;
  iconOnly?: boolean;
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
  iconOnly = false,
) {
  const sizeClass = compact ? "px-3 py-2.5 text-xs" : "px-3 py-2.5 text-sm";
  const alignmentClass = iconOnly ? "justify-center gap-0 px-2" : "";
  const colorClass = isActive
    ? activeClass
    : "text-muted hover:bg-page hover:text-foreground";

  return `flex items-center gap-3 rounded-lg ${sizeClass} ${alignmentClass} font-medium transition duration-150 ease-in-out focus:outline-none ${colorClass}`;
}

function MenuLinks({
  menus,
  compact = false,
  iconOnly = false,
  onNavigate,
}: MenuLinksProps) {
  const listSpacing = compact ? "gap-1" : "gap-2 pl-4";

  return (
    <ul className={`flex flex-col ${listSpacing}`}>
      {menus.map((menu) => {
        const Icon = menu.icon;

        return (
          <li key={menu.path}>
            <NavLink
              to={menu.path}
              onClick={onNavigate}
              aria-label={iconOnly ? menu.label : undefined}
              title={iconOnly ? menu.label : undefined}
              className={({ isActive }) =>
                getLinkClass(isActive, compact, "text-brand", iconOnly)
              }
            >
              <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
              {!iconOnly && <span>{menu.label}</span>}
            </NavLink>
          </li>
        );
      })}
    </ul>
  );
}

type MobileMenu = "process" | "settings";

interface SidebarProps {
  expanded: boolean;
}

export function Sidebar({ expanded }: SidebarProps) {
  const { permissions, loading, error } = useUserPermissionQuery();
  const { pathname } = useLocation();
  const permissionNames = new Set(permissions);
  const canView = (menu: MenuItem) => {
    if (menu.permission) {
      return permissionNames.has(menu.permission);
    }

    return (
      !menu.permissions ||
      menu.permissions.some((permission) => permissionNames.has(permission))
    );
  };
  const visibleProcessMenus = processMenus.filter(canView);
  const visibleSettingsMenus = settingsMenus.filter(canView);
  const processActive = isMenuActive(pathname, visibleProcessMenus);
  const settingsActive = isMenuActive(pathname, visibleSettingsMenus);
  const canViewDashboard = permissionNames.has("DASHBOARD_READ");
  const [showProcess, setShowProcess] = useState(processActive);
  const [showSettings, setShowSettings] = useState(settingsActive);
  const [mobileMenu, setMobileMenu] = useState<MobileMenu | null>(null);

  function toggleMobileMenu(menu: MobileMenu) {
    if (mobileMenu === menu) {
      setMobileMenu(null);
      return;
    }

    setMobileMenu(menu);
  }

  return (
    <aside className="border-border bg-surface lg:sticky lg:top-0 lg:h-screen lg:self-start lg:border-r">
      <div
        className={`hidden flex-col gap-8 overflow-y-auto pt-6 pb-2 lg:flex lg:h-full lg:overscroll-contain lg:pt-4 lg:pb-2 ${
          expanded ? "px-4" : "px-2"
        }`}
      >
        <div
          className={`flex items-center ${
            expanded ? "gap-3" : "justify-center"
          }`}
        >
          <img
            alt=""
            aria-hidden="true"
            className="h-11 w-11 shrink-0 object-contain"
            src="/icon.png"
          />
          {expanded && (
            <div className="min-w-0">
              <p className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
                PIMS
              </p>
              <p className="text-xs text-muted">Workspace</p>
            </div>
          )}
        </div>

        <nav aria-label="Main navigation" className="min-w-0">
          {error && (
            <p
              role="alert"
              className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              Could not load navigation permissions.
            </p>
          )}
          <ul className="flex flex-col gap-3">
            {canViewDashboard && (
              <li>
                <NavLink
                  to="/dashboard"
                  aria-label={!expanded ? "Dashboard" : undefined}
                  title={!expanded ? "Dashboard" : undefined}
                  className={({ isActive }) =>
                    getLinkClass(isActive, !expanded, undefined, !expanded)
                  }
                >
                  <FaTachometerAlt
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0"
                  />
                  {expanded && <span>Dashboard</span>}
                </NavLink>
              </li>
            )}
            {visibleProcessMenus.length > 0 && (
              <li>
                <button
                  aria-controls="desktop-process-links"
                  aria-expanded={showProcess}
                  aria-label={!expanded ? "Process" : undefined}
                  title={!expanded ? "Process" : undefined}
                  className={`${getLinkClass(
                    processActive || showProcess,
                    !expanded,
                    undefined,
                    !expanded,
                  )} w-full text-left`}
                  onClick={() => setShowProcess(!showProcess)}
                  type="button"
                >
                  <FaClipboardList
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0"
                  />
                  {expanded && <span className="flex-1">Process</span>}
                  {expanded && (
                    <FaChevronDown
                      aria-hidden="true"
                      className={`h-3 w-3 transition-transform ${
                        showProcess ? "rotate-180" : ""
                      }`}
                    />
                  )}
                </button>
                {showProcess && (
                  <div id="desktop-process-links" className="mt-2">
                    <MenuLinks
                      menus={visibleProcessMenus}
                      compact={!expanded}
                      iconOnly={!expanded}
                    />
                  </div>
                )}
              </li>
            )}
            {visibleSettingsMenus.length > 0 && (
              <li>
                <button
                  aria-controls="desktop-settings-links"
                  aria-expanded={showSettings}
                  aria-label={!expanded ? "Settings" : undefined}
                  title={!expanded ? "Settings" : undefined}
                  className={`${getLinkClass(
                    settingsActive || showSettings,
                    !expanded,
                    undefined,
                    !expanded,
                  )} w-full text-left`}
                  onClick={() => setShowSettings(!showSettings)}
                  type="button"
                >
                  <FaCog aria-hidden="true" className="h-5 w-5 shrink-0" />
                  {expanded && <span className="flex-1">Settings</span>}
                  {expanded && (
                    <FaChevronDown
                      aria-hidden="true"
                      className={`h-3 w-3 transition-transform ${
                        showSettings ? "rotate-180" : ""
                      }`}
                    />
                  )}
                </button>
                {showSettings && (
                  <div id="desktop-settings-links" className="mt-2">
                    <MenuLinks
                      menus={visibleSettingsMenus}
                      compact={!expanded}
                      iconOnly={!expanded}
                    />
                  </div>
                )}
              </li>
            )}
          </ul>
          {loading && (
            <p className="mt-3 px-3 text-xs text-muted">
              Loading permissions...
            </p>
          )}
        </nav>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-surface px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgb(15_23_42_/_0.08)] lg:hidden"
      >
        {error && (
          <p
            role="alert"
            className="absolute inset-x-3 bottom-full mb-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            Could not load navigation permissions.
          </p>
        )}
        {mobileMenu && (
          <div
            className="absolute inset-x-3 bottom-full mb-2 max-h-[60vh] overflow-y-auto rounded-xl border border-border bg-surface p-2 shadow-lg"
            id={`mobile-${mobileMenu}-links`}
          >
            <MenuLinks
              menus={
                mobileMenu === "process"
                  ? visibleProcessMenus
                  : visibleSettingsMenus
              }
              compact
              onNavigate={() => setMobileMenu(null)}
            />
          </div>
        )}
        <ul className="mx-auto flex max-w-lg items-stretch justify-around">
          {canViewDashboard && (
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
          )}
          {visibleProcessMenus.length > 0 && (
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
          )}
          {visibleSettingsMenus.length > 0 && (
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
          )}
        </ul>
      </nav>
    </aside>
  );
}
