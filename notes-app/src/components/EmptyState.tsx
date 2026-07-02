"use client";

import { motion } from "framer-motion";
import { TbNotebook, TbPlus } from "react-icons/tb";

interface EmptyStateProps {
  searching: boolean;
  onAdd: () => void;
}

export default function EmptyState({ searching, onAdd }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="mx-auto flex max-w-sm flex-col items-center gap-4 py-24 text-center"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-border-soft bg-surface text-muted">
        <TbNotebook className="h-6 w-6" />
      </div>
      {searching ? (
        <>
          <h2 className="font-display text-lg font-semibold text-text">No matches</h2>
          <p className="text-sm text-muted">
            Nothing on the board matches your search. Try a different word.
          </p>
        </>
      ) : (
        <>
          <h2 className="font-display text-lg font-semibold text-text">The board is empty</h2>
          <p className="text-sm text-muted">
            Pin your first note and it&apos;ll show up here, right where you left it.
          </p>
          <button
            type="button"
            onClick={onAdd}
            className="mt-2 flex items-center gap-1.5 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-soft cursor-pointer"
          >
            <TbPlus className="h-4 w-4" />
            Add a note
          </button>
        </>
      )}
    </motion.div>
  );
}
