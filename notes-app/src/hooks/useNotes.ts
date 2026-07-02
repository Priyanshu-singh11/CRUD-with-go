import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { notesApi, NotesPage } from "@/lib/api";
import { Note, NoteInput } from "@/types/note";

export const notesKeys = {
  all: ["notes"] as const,
  list: (page: number, limit: number, search: string) =>
    [...notesKeys.all, "list", { page, limit, search }] as const,
};

export function useNotesQuery(page: number, limit: number, search: string) {
  return useQuery({
    queryKey: notesKeys.list(page, limit, search),
    queryFn: () => notesApi.list({ page, limit, search: search || undefined }),
    // Keep showing the previous page's data while the next page loads,
    // instead of flashing a loading state on every pagination click.
    placeholderData: keepPreviousData,
    staleTime: 15_000,
  });
}

export function useCreateNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: NoteInput) => notesApi.create(data),
    onSuccess: () => {
      // A new note can shift pagination/totals on any page, so invalidate
      // every cached notes list rather than trying to patch them individually.
      queryClient.invalidateQueries({ queryKey: notesKeys.all });
    },
  });
}

export function useUpdateNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: NoteInput }) =>
      notesApi.update(id, data),
    onSuccess: (updated, { id }) => {
      // Patch every cached page that currently holds this note so the UI
      // updates instantly without waiting on a refetch.
      queryClient.setQueriesData<NotesPage>(
        { queryKey: notesKeys.all },
        (page) =>
          page
            ? {
                ...page,
                notes: page.notes.map((n) => (n.id === id ? { ...n, ...updated } : n)),
              }
            : page
      );
    },
  });
}

export function useDeleteNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notesApi.remove(id),
    // Optimistic update: remove the note from the cache immediately, and
    // roll back if the request fails.
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: notesKeys.all });
      const previous = queryClient.getQueriesData<NotesPage>({ queryKey: notesKeys.all });

      queryClient.setQueriesData<NotesPage>({ queryKey: notesKeys.all }, (page) =>
        page
          ? {
              ...page,
              notes: page.notes.filter((n) => n.id !== id),
              total: Math.max(0, page.total - 1),
            }
          : page
      );

      return { previous };
    },
    onError: (_err, _id, context) => {
      context?.previous.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: notesKeys.all });
    },
  });
}

export type { Note };
