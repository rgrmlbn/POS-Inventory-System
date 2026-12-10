import { Outlet } from "react-router-dom";
import { useState } from "react";
import { Navbar } from "./Navbar";
import { Sidebar } from "./Sidebar";

export function Layout() {
  const [sidebarExpanded, setSidebarExpanded] = useState(true);

  return (
    <div
      className={`min-h-screen bg-page text-foreground lg:grid lg:transition-[grid-template-columns] lg:duration-300 lg:ease-in-out ${
        sidebarExpanded
          ? "lg:grid-cols-[260px_minmax(0,1fr)]"
          : "lg:grid-cols-[76px_minmax(0,1fr)]"
      }`}
    >
      <Sidebar expanded={sidebarExpanded} />
      <Navbar
        sidebarExpanded={sidebarExpanded}
        onToggleSidebar={() => setSidebarExpanded((expanded) => !expanded)}
      />
      <main className="min-w-0 px-4 pt-24 pb-24 sm:px-6 lg:px-8 lg:pt-28 lg:pb-8">
        <div className="mx-auto w-full max-w-7xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
