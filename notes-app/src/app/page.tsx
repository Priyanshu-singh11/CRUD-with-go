"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Note, NoteInput } from "@/types/note";
import {
  useCreateNote,
  useDeleteNote,
  useNotesQuery,
  useUpdateNote,
} from "@/hooks/useNotes";
import { useDebounce } from "@/hooks/useDebounce";
import Header from "@/components/Header";
import NoteCard from "@/components/NoteCard";
import NoteDrawer from "@/components/NoteDrawer";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import Toast, { ToastState } from "@/components/Toast";
import CardSkeleton from "@/components/CardSkeleton";
import Pagination from "@/components/Pagination";

const PAGE_SIZE = 8;

export default function Home() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);

  // Reset to page 1 whenever the (debounced) search term changes.
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const { data, isPending, isError, isFetching, refetch } = useNotesQuery(
    page,
    PAGE_SIZE,
    debouncedSearch
  );

  const createNote = useCreateNote();
  const updateNote = useUpdateNote();
  const deleteNote = useDeleteNote();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Note | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  function showToast(message: string, variant: ToastState["variant"]) {
    setToast({ id: Date.now(), message, variant });
    window.setTimeout(() => {
      setToast((current) => (current && current.message === message ? null : current));
    }, 3000);
  }

  function openCreate() {
    setEditingNote(null);
    setDrawerOpen(true);
  }

  function openEdit(note: Note) {
    setEditingNote(note);
    setDrawerOpen(true);
  }

  async function handleSave(input: NoteInput) {
    try {
      if (editingNote) {
        await updateNote.mutateAsync({ id: editingNote.id, data: input });
        showToast("Note updated", "success");
      } else {
        await createNote.mutateAsync(input);
        showToast("Note pinned", "success");
        setPage(1);
      }
      setDrawerOpen(false);
      setEditingNote(null);
    } catch {
      showToast("Couldn't save the note. Try again.", "error");
    }
  }

  async function handleConfirmDelete() {
    if (!pendingDelete) return;
    try {
      await deleteNote.mutateAsync(pendingDelete.id);
      showToast("Note deleted", "success");
      setPendingDelete(null);
    } catch {
      showToast("Couldn't delete the note. Try again.", "error");
    }
  }

  const notes = data?.notes ?? [];
  const totalPages = data?.totalPages ?? 1;
  const totalCount = data?.total ?? notes.length;
  const showSkeleton = isPending;

  return (
    <div className="flex min-h-screen flex-col bg-bg transition-theme">
      <Header
        count={totalCount}
        search={search}
        onSearchChange={setSearch}
        onAdd={openCreate}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-24 pt-10">
        {showSkeleton && (
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: PAGE_SIZE }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        )}

        {!showSkeleton && isError && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mx-auto flex max-w-md flex-col items-center gap-3 py-24 text-center"
          >
            <h2 className="font-display text-lg font-semibold text-text">
              Can&apos;t reach the board
            </h2>
            <p className="text-sm text-muted">
              The Gin API didn&apos;t respond. Make sure it&apos;s running and that
              <code className="mx-1 rounded bg-surface px-1.5 py-0.5 font-mono text-xs text-accent-soft">
                NEXT_PUBLIC_API_URL
              </code>
              points to it.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-2 rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-text transition-colors hover:border-accent cursor-pointer"
            >
              Retry
            </button>
          </motion.div>
        )}

        {!showSkeleton && !isError && notes.length === 0 && (
          <EmptyState searching={debouncedSearch.trim().length > 0} onAdd={openCreate} />
        )}

        {!showSkeleton && !isError && notes.length > 0 && (
          <>
            <AnimatePresence mode="wait">
              <motion.div
                key={page}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: isFetching ? 0.5 : 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              >
                {notes.map((note, index) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    index={index}
                    onEdit={openEdit}
                    onDelete={(n) => setPendingDelete(n)}
                  />
                ))}
              </motion.div>
            </AnimatePresence>

            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
              disabled={isFetching}
            />
          </>
        )}
      </main>

      <footer className="border-t border-border-soft px-6 py-6 text-center font-mono text-[11px] text-muted-2">
        built with gin + next.js
      </footer>

      <NoteDrawer
        open={drawerOpen}
        note={editingNote}
        saving={createNote.isPending || updateNote.isPending}
        onClose={() => setDrawerOpen(false)}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={!!pendingDelete}
        title={pendingDelete?.title ?? ""}
        deleting={deleteNote.isPending}
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      <Toast toast={toast} />
    </div>
  );
}
