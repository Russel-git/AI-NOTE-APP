"use client";

import { Plus, Search, FileText } from "lucide-react";
import type { Note } from "@/lib/api";

interface NoteListProps {
  notes: Note[];
  selectedId: number | null;
  search: string;
  loading: boolean;
  onSearchChange: (value: string) => void;
  onSelect: (note: Note) => void;
  onNewNote: () => void;
}

export function NoteList({
  notes,
  selectedId,
  search,
  loading,
  onSearchChange,
  onSelect,
  onNewNote,
}: NoteListProps) {
  const filtered = notes.filter((n) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      n.title.toLowerCase().includes(q) ||
      n.content.toLowerCase().includes(q) ||
      (n.tags || "").toLowerCase().includes(q)
    );
  });

  return (
    <aside className="flex h-full flex-col border-b border-slate-200 bg-white lg:border-r lg:border-b-0">
      <div className="border-b border-slate-200 p-4">
        <button
          type="button"
          onClick={onNewNote}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          <span>New Note</span>
        </button>

        <div className="relative mt-3">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search notes or tags..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {loading ? (
          <div className="space-y-2 p-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-12 text-center text-slate-500">
            <FileText className="mb-2 h-8 w-8 text-slate-300" />
            <p className="text-sm font-medium">
              {notes.length === 0 ? "No notes yet" : "No matching notes"}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {notes.length === 0
                ? "Click New Note to create your first note."
                : "Try a different search term."}
            </p>
          </div>
        ) : (
          <ul className="space-y-1.5">
            {filtered.map((note) => {
              const isSelected = note.id === selectedId;
              const tags = note.tags
                ? note.tags
                    .split(",")
                    .map((t) => t.trim())
                    .filter(Boolean)
                : [];

              return (
                <li key={note.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(note)}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      isSelected
                        ? "border-indigo-200 bg-indigo-50/70 shadow-xs"
                        : "border-transparent hover:border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="line-clamp-1 text-sm font-semibold text-slate-900">
                        {note.title}
                      </h3>
                      <span className="shrink-0 text-[11px] text-slate-400">
                        {new Date(note.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                      {note.content}
                    </p>
                    {tags.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
