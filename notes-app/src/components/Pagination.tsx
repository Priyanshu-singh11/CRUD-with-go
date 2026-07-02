"use client";

import { motion } from "framer-motion";
import { TbChevronLeft, TbChevronRight } from "react-icons/tb";

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

function getPageNumbers(page: number, totalPages: number): (number | "ellipsis")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages = new Set<number>([1, totalPages, page, page - 1, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);

  const result: (number | "ellipsis")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push("ellipsis");
    result.push(p);
  });
  return result;
}

export default function Pagination({ page, totalPages, onPageChange, disabled }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = getPageNumbers(page, totalPages);

  return (
    <nav
      aria-label="Notes pagination"
      className="mt-4 flex items-center justify-center gap-1.5 sm:gap-2"
    >
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={disabled || page <= 1}
        aria-label="Previous page"
        className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-surface text-muted transition-colors hover:enabled:text-accent-soft hover:enabled:border-accent/50 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
      >
        <TbChevronLeft className="h-4 w-4" />
      </button>

      <ul className="flex items-center gap-1.5 sm:gap-2">
        {pages.map((p, i) =>
          p === "ellipsis" ? (
            <li key={`ellipsis-${i}`} className="px-1 text-muted-2 select-none">
              …
            </li>
          ) : (
            <li key={p} className="relative">
              <button
                type="button"
                onClick={() => onPageChange(p)}
                disabled={disabled}
                aria-current={p === page ? "page" : undefined}
                className={`relative flex h-9 w-9 items-center justify-center rounded-md font-mono text-sm transition-colors cursor-pointer ${
                  p === page ? "text-accent-ink" : "text-muted hover:text-text"
                }`}
              >
                {p === page && (
                  <motion.span
                    layoutId="pagination-active"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-md bg-accent shadow-[0_0_16px_-2px_var(--glow-purple)]"
                  />
                )}
                <span className="relative z-10">{p}</span>
              </button>
            </li>
          )
        )}
      </ul>

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={disabled || page >= totalPages}
        aria-label="Next page"
        className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-surface text-muted transition-colors hover:enabled:text-accent-soft hover:enabled:border-accent/50 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
      >
        <TbChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
