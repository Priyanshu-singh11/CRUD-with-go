import { Note, NoteInput } from "@/types/note";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!res.ok) {
    const message = await res.text().catch(() => "");
    throw new Error(message || `Request failed with status ${res.status}`);
  }

  // DELETE may return no content
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : (undefined as T);
}

export interface NotesPage {
  notes: Note[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ListNotesParams {
  page: number;
  limit: number;
  search?: string;
}

// Backend may respond in a few different shapes depending on whether
// pagination is implemented server-side yet:
//   { notes: [...], total: 42 }          <- ideal, server-side pagination
//   { notes: [...] }                     <- no total provided
//   [...]                                <- plain array, no pagination at all
// This normalizes all three into one predictable NotesPage, falling back to
// client-side slicing when the server doesn't paginate for us.
function normalizeNotesPage(raw: unknown, params: ListNotesParams): NotesPage {
  const { page, limit } = params;

  let allNotes: Note[];
  let total: number | undefined;

  if (Array.isArray(raw)) {
    allNotes = raw as Note[];
  } else if (raw && typeof raw === "object" && "notes" in raw) {
    const obj = raw as { notes: Note[]; total?: number; count?: number };
    allNotes = obj.notes ?? [];
    total = obj.total ?? obj.count;
  } else {
    allNotes = [];
  }

  // Server already paginated (returned <= limit items) and gave us a total.
  if (typeof total === "number") {
    return {
      notes: allNotes,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  // Server returned everything at once (or more than one page's worth) —
  // paginate on the client so the UI still behaves correctly.
  if (allNotes.length > limit || page > 1) {
    const start = (page - 1) * limit;
    const pageSlice = allNotes.slice(start, start + limit);
    return {
      notes: pageSlice,
      total: allNotes.length,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(allNotes.length / limit)),
    };
  }

  return {
    notes: allNotes,
    total: allNotes.length,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(allNotes.length / limit)),
  };
}

function unwrapOne(raw: unknown): Note {
  if (raw && typeof raw === "object" && "note" in raw) {
    return (raw as { note: Note }).note;
  }
  return raw as Note;
}

export const notesApi = {
  list: async (params: ListNotesParams): Promise<NotesPage> => {
    const query = new URLSearchParams({
      page: String(params.page),
      limit: String(params.limit),
      ...(params.search ? { search: params.search } : {}),
    });
    const raw = await request<unknown>(`/notes?${query.toString()}`);
    return normalizeNotesPage(raw, params);
  },
  get: async (id: string) => unwrapOne(await request<unknown>(`/notes/${id}`)),
  create: async (data: NoteInput) =>
    unwrapOne(
      await request<unknown>("/notes", {
        method: "POST",
        body: JSON.stringify(data),
      })
    ),
  update: async (id: string, data: NoteInput) =>
    unwrapOne(
      await request<unknown>(`/notes/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      })
    ),
  remove: (id: string) =>
    request<void>(`/notes/${id}`, {
      method: "DELETE",
    }),
};
