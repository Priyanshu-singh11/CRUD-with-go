"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { TbPin, TbPlus, TbSearch } from "react-icons/tb";
import ThemeToggle from "@/components/ThemeToggle";

interface HeaderProps {
  count: number;
  search: string;
  onSearchChange: (value: string) => void;
  onAdd: () => void;
}

export default function Header({ count, search, onSearchChange, onAdd }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 12);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`sticky top-0 z-30 border-b transition-all duration-300 ${
        scrolled
          ? "border-border-soft bg-bg/85 backdrop-blur-md py-3"
          : "border-transparent bg-transparent py-6"
      }`}
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-accent text-accent-ink">
            <TbPin className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-lg font-semibold leading-none text-text">
              Pinboard
            </h1>
            <p className="font-mono text-[11px] text-muted-2 mt-1">
              {count} {count === 1 ? "note" : "notes"} pinned
            </p>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-end gap-3 sm:flex-none">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <TbSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-2" />
            <input
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search notes…"
              aria-label="Search notes"
              className="w-full rounded-md border border-border bg-surface py-2 pl-9 pr-3 text-sm text-text placeholder:text-muted-2 outline-none transition-colors focus:border-accent"
            />
          </div>

          <ThemeToggle />

          <button
            type="button"
            onClick={onAdd}
            className="flex shrink-0 items-center gap-1.5 rounded-md bg-accent px-3.5 py-2 text-sm font-semibold text-accent-ink transition-all hover:bg-accent-soft hover:shadow-[0_0_0_4px_var(--glow-purple)] cursor-pointer"
          >
            <TbPlus className="h-4 w-4" />
            <span className="hidden sm:inline">New note</span>
          </button>
        </div>
      </div>
    </motion.header>
  );
}
