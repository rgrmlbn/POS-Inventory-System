import { Outlet } from "react-router-dom";
import { ThemeToggle } from "../theme/button/ThemeToggle";
import { ProfileButton } from "../../user/user/profile/components/ProfileButton";
import { Sidebar } from "./Sidebar";

export function Layout() {
  return (
    <div className="min-h-screen bg-page text-foreground lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <Sidebar />
      <div className="fixed right-3 top-3 z-50 flex items-start gap-2 sm:right-4 sm:top-4">
        <ThemeToggle />
        <ProfileButton />
      </div>
      <main className="min-w-0 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8">
        <div className="mx-auto w-full max-w-7xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
