"use client";

import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";

// Pages with their own navigation bar render the toggle inside it instead.
const PAGES_WITH_NAV = ["/dashboard", "/admin/dashboard"];

/** Theme toggle pinned to the top-right corner on pages without a navigation bar. */
export default function FloatingThemeToggle() {
  const pathname = usePathname();
  if (PAGES_WITH_NAV.includes(pathname)) return null;
  return <ThemeToggle className="fixed right-3 top-3 z-[60] sm:right-5 sm:top-5" />;
}
