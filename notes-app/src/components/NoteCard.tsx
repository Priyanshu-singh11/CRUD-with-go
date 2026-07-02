"use client";

import { motion } from "framer-motion";
import { TbPin, TbPinFilled, TbPencil, TbTrash } from "react-icons/tb";
import { Note } from "@/types/note";
import { hashToRange, pinColorFor } from "@/lib/cardStyle";

interface NoteCardProps {
  note: Note;
  index: number;
  onEdit: (note: Note) => void;
  onDelete: (note: Note) => void;
}

function formatDate(value?: string) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function NoteCard({ note, index, onEdit, onDelete }: NoteCardProps) {
  const rotation = hashToRange(note.id, -3.5, 3.5);
  const pin = pinColorFor(note.id);
  const date = formatDate(note.updatedAt || note.createdAt);
  const isPinned = !!note.pinned;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24, rotate: rotation }}
      whileInView={{ opacity: 1, y: 0, rotate: rotation }}
      viewport={{ once: true, margin: "-40px" }}
      exit={{ opacity: 0, scale: 0.85, rotate: rotation * 2, transition: { duration: 0.2 } }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.4), ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ rotate: 0, y: -6, scale: 1.02 }}
      className="group relative"
      style={{ transformOrigin: "top center" }}
    >
      {/* Pin / thumbtack — solid + glowing when pinned, outline otherwise */}
      <div
        className="absolute -top-3 left-1/2 -translate-x-1/2 z-10 flex h-6 w-6 items-center justify-center rounded-full transition-transform duration-300 group-hover:scale-110"
        style={
          isPinned
            ? {
              backgroundColor: pin,
              boxShadow: `0 0 0 3px var(--bg), 0 0 16px 2px ${pin}99, 0 2px 6px rgba(0,0,0,0.5)`,
            }
            : {
              backgroundColor: "var(--surface-2)",
              boxShadow: "0 0 0 3px var(--bg), 0 2px 4px rgba(0,0,0,0.4)",
            }
        }
        aria-hidden
      >
        {isPinned ? (
          <TbPinFilled className="h-3.5 w-3.5 text-black/40" />
        ) : (
          <TbPin className="h-3.5 w-3.5 text-muted-2" />
        )}
      </div>

      {/* Gradient glow ring: faint when pinned, full on hover for any card */}
      <div
        className="glow-ring blur-[2px]"
        style={{ opacity: isPinned ? 0.55 : 0 }}
      />
      <div className="glow-ring opacity-0 transition-opacity duration-300 group-hover:opacity-90" />

      <div className="torn-edge relative flex h-full min-h-[180px] flex-col gap-3 rounded-sm border border-border-soft bg-surface p-5 pt-6 shadow-[0_1px_0_rgba(255,255,255,0.04)_inset,0_12px_28px_-12px_rgba(0,0,0,0.75)] transition-shadow duration-300 group-hover:shadow-[0_1px_0_rgba(255,255,255,0.05)_inset,0_22px_40px_-16px_rgba(0,0,0,0.9),0_0_28px_-6px_var(--glow-purple)]">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-[1.05rem] font-semibold leading-snug text-text break-words" dangerouslySetInnerHTML={{
            __html: note.content ?? "",
          }} />

        </div>

        <p className="flex-1 whitespace-pre-wrap text-sm leading-relaxed text-muted break-words" dangerouslySetInnerHTML={{
          __html: note.content ?? "",
        }} />



        <div className="flex items-center justify-between border-t border-border-soft pt-3">
          <span className="font-mono text-[11px] tracking-wide text-muted-2">
            {date ?? "—"}
          </span>

          <div className="flex items-center gap-1 opacity-0 translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0">
            <button
              type="button"
              onClick={() => onEdit(note)}
              aria-label={`Edit ${note.title || "note"}`}
              className="rounded-md p-1.5 text-muted hover:bg-surface-2 hover:text-accent-soft transition-colors cursor-pointer"
            >
              <TbPencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(note)}
              aria-label={`Delete ${note.title || "note"}`}
              className="rounded-md p-1.5 text-muted hover:bg-surface-2 hover:text-danger transition-colors cursor-pointer"
            >
              <TbTrash className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
