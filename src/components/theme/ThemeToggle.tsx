"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#DDD8CE] bg-white text-[#111C18] hover:border-[#133A2A] transition dark:border-[#2A3B33] dark:bg-[#16211C] dark:text-[#EFECE6] dark:hover:border-[#E38B67] ${className}`}
    >
      {theme === "dark" ? (
        <Sun className="h-4 w-4 text-[#E38B67]" />
      ) : (
        <Moon className="h-4 w-4 text-[#133A2A]" />
      )}
    </button>
  );
}
