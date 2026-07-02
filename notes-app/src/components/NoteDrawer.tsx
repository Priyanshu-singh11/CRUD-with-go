"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { TbX, TbLoader2, TbPin, TbPinFilled } from "react-icons/tb";
import { Note, NoteInput } from "@/types/note";

interface NoteDrawerProps {
  open: boolean;
  note: Note | null;
  saving: boolean;
  onClose: () => void;
  onSave: (data: NoteInput) => Promise<void>;
}

export default function NoteDrawer({ open, note, saving, onClose, onSave }: NoteDrawerProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    if (open) {
      setTitle(note?.title ?? "");
      setContent(note?.content ?? "");
      setPinned(note?.pinned ?? false);
    }
  }, [open, note]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() && !content.trim()) return;
    await onSave({ title: title.trim(), content: content.trim(), pinned });
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          />
          <motion.aside
            key="drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-border bg-board shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label={note ? "Edit note" : "New note"}
          >
            <div className="flex items-center justify-between border-b border-border-soft px-6 py-5">
              <h2 className="font-display text-lg font-semibold text-text">
                {note ? "Edit note" : "New note"}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="rounded-md p-1.5 text-muted hover:bg-surface-2 hover:text-text transition-colors cursor-pointer"
              >
                <TbX className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-6">
              <div className="flex flex-col gap-2">
                <label htmlFor="title" className="font-mono text-xs uppercase tracking-wider text-muted">
                  Title
                </label>
                <input
                  id="title"
                  autoFocus
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Give it a name"
                  className="rounded-md border border-border bg-surface px-3.5 py-2.5 text-text placeholder:text-muted-2 outline-none transition-colors focus:border-accent"
                />
              </div>

              <div className="flex flex-1 flex-col gap-2">
                <label htmlFor="content" className="font-mono text-xs uppercase tracking-wider text-muted">
                  Content
                </label>
                <textarea
                  id="content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write what you don't want to forget…"
                  className="min-h-[240px] flex-1 resize-none rounded-md border border-border bg-surface px-3.5 py-2.5 text-text placeholder:text-muted-2 outline-none transition-colors focus:border-accent leading-relaxed"
                />
              </div>

              <button
                type="button"
                onClick={() => setPinned((p) => !p)}
                aria-pressed={pinned}
                className={`flex items-center gap-2 self-start rounded-full border px-3.5 py-2 text-sm font-medium transition-all cursor-pointer ${
                  pinned
                    ? "border-accent/60 bg-accent/15 text-accent-soft shadow-[0_0_18px_-4px_var(--glow-purple)]"
                    : "border-border bg-surface text-muted hover:text-text"
                }`}
              >
                {pinned ? <TbPinFilled className="h-4 w-4" /> : <TbPin className="h-4 w-4" />}
                {pinned ? "Pinned to top" : "Pin to top"}
              </button>

              <div className="flex items-center justify-end gap-3 border-t border-border-soft pt-5">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-md px-4 py-2 text-sm font-medium text-muted hover:text-text transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || (!title.trim() && !content.trim())}
                  className="flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-ink transition-all hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                  {saving && <TbLoader2 className="h-4 w-4 animate-spin" />}
                  {note ? "Save changes" : "Pin note"}
                </button>
              </div>
            </form>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
