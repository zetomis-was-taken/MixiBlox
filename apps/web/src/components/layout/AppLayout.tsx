import { Outlet } from "react-router";
import { AppSidebar } from "./AppSidebar";

export function AppLayout() {
  return (
    <div className="min-h-screen bg-vh-canvas text-vh-ink flex flex-col sm:flex-row">
      <AppSidebar />
      <main className="flex-1 min-w-0 px-5 py-6 sm:px-8 sm:py-8 lg:px-10">
        <div className="mx-auto w-full max-w-7xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
