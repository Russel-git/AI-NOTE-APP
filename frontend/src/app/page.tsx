"use client";

import { useCallback, useEffect, useState } from "react";
import { NotebookPen, Plus } from "lucide-react";
import {
  createNote,
  deleteNote,
  generateNoteTags,
  getHealth,
  listNotes,
  suggestNoteTitle,
  summarizeNote,
  updateNote,
  type HealthStatus,
  type Note,
} from "@/lib/api";
import { ConfirmModal } from "@/components/ConfirmModal";
import { HealthBadge } from "@/components/HealthBadge";
import { NoteDetail } from "@/components/NoteDetail";
import { NoteForm } from "@/components/NoteForm";
import { NoteList } from "@/components/NoteList";

type Mode = "view" | "create" | "edit";

export default function HomePage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [mode, setMode] = useState<Mode>("view");
  const [search, setSearch] = useState("");

  const [loadingNotes, setLoadingNotes] = useState(true);
  const [notesError, setNotesError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Note | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [aiLoading, setAiLoading] = useState<
    "summarize" | "tags" | "title" | null
  >(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [suggestedTitle, setSuggestedTitle] = useState<string | null>(null);

  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [healthLoading, setHealthLoading] = useState(false);
  const [healthError, setHealthError] = useState<string | null>(null);

  const fetchHealth = useCallback(async () => {
    setHealthLoading(true);
    setHealthError(null);
    try {
      const data = await getHealth();
      setHealth(data);
    } catch (err) {
      setHealthError(err instanceof Error ? err.message : "Health check failed");
    } finally {
      setHealthLoading(false);
    }
  }, []);

  const fetchNotes = useCallback(async () => {
    setLoadingNotes(true);
    setNotesError(null);
    try {
      const data = await listNotes();
      setNotes(data);
      setSelectedId((prev) => {
        if (prev && data.some((n) => n.id === prev)) return prev;
        return data[0]?.id ?? null;
      });
    } catch (err) {
      setNotesError(
        err instanceof Error ? err.message : "Failed to load notes from backend"
      );
    } finally {
      setLoadingNotes(false);
    }
  }, []);

  useEffect(() => {
    fetchNotes();
    fetchHealth();
  }, [fetchNotes, fetchHealth]);

  const selectedNote = notes.find((n) => n.id === selectedId) ?? null;

  function handleSelectNote(note: Note) {
    setSelectedId(note.id);
    setMode("view");
    setAiError(null);
    setSuggestedTitle(null);
  }

  function handleNewNote() {
    setMode("create");
    setAiError(null);
    setSuggestedTitle(null);
  }

  async function handleSaveNote(payload: { title: string; content: string }) {
    setSaving(true);
    setNotesError(null);
    try {
      if (mode === "create") {
        const created = await createNote(payload);
        setNotes((prev) => [created, ...prev]);
        setSelectedId(created.id);
      } else if (mode === "edit" && selectedNote) {
        const updated = await updateNote(selectedNote.id, payload);
        setNotes((prev) =>
          prev.map((n) => (n.id === updated.id ? updated : n))
        );
      }
      setMode("view");
    } catch (err) {
      setNotesError(
        err instanceof Error ? err.message : "Failed to save note"
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteNote(deleteTarget.id);
      const remaining = notes.filter((n) => n.id !== deleteTarget.id);
      setNotes(remaining);
      if (selectedId === deleteTarget.id) {
        setSelectedId(remaining[0]?.id ?? null);
        setMode("view");
      }
      setDeleteTarget(null);
    } catch (err) {
      setNotesError(
        err instanceof Error ? err.message : "Failed to delete note"
      );
    } finally {
      setDeleting(false);
    }
  }

  async function handleSummarize() {
    if (!selectedNote) return;
    setAiLoading("summarize");
    setAiError(null);
    try {
      const updated = await summarizeNote(selectedNote.id);
      setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : "AI is currently unavailable."
      );
    } finally {
      setAiLoading(null);
    }
  }

  async function handleGenerateTags() {
    if (!selectedNote) return;
    setAiLoading("tags");
    setAiError(null);
    try {
      const updated = await generateNoteTags(selectedNote.id);
      setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : "AI is currently unavailable."
      );
    } finally {
      setAiLoading(null);
    }
  }

  async function handleSuggestTitle() {
    if (!selectedNote) return;
    setAiLoading("title");
    setAiError(null);
    try {
      const res = await suggestNoteTitle(selectedNote.id);
      setSuggestedTitle(res.suggested_title);
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : "AI is currently unavailable."
      );
    } finally {
      setAiLoading(null);
    }
  }

  async function handleApplySuggestedTitle(title: string) {
    if (!selectedNote) return;
    try {
      const updated = await updateNote(selectedNote.id, { title });
      setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
      setSuggestedTitle(null);
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : "Failed to apply suggested title."
      );
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <NotebookPen className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900">
                AI Notes App
              </h1>
              <p className="text-xs text-slate-500">
                FastAPI &middot; PostgreSQL &middot; Ollama &middot; Next.js
              </p>
            </div>
          </div>

          <HealthBadge
            health={health}
            loading={healthLoading}
            error={healthError}
            onRefresh={fetchHealth}
          />
        </div>
      </header>

      {/* Error banner */}
      {notesError && (
        <div className="mx-auto mt-4 w-full max-w-7xl px-4 sm:px-6">
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {notesError}
          </div>
        </div>
      )}

      {/* Main Workspace */}
      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-6 p-4 sm:p-6 lg:grid-cols-12">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:col-span-4 lg:h-[calc(100vh-8.5rem)]">
          <NoteList
            notes={notes}
            selectedId={mode === "create" ? null : selectedId}
            search={search}
            loading={loadingNotes}
            onSearchChange={setSearch}
            onSelect={handleSelectNote}
            onNewNote={handleNewNote}
          />
        </div>

        <div className="lg:col-span-8 lg:h-[calc(100vh-8.5rem)]">
          {mode === "create" ? (
            <NoteForm
              saving={saving}
              onSave={handleSaveNote}
              onCancel={() => setMode("view")}
            />
          ) : mode === "edit" && selectedNote ? (
            <NoteForm
              initialNote={selectedNote}
              saving={saving}
              onSave={handleSaveNote}
              onCancel={() => setMode("view")}
            />
          ) : selectedNote ? (
            <NoteDetail
              note={selectedNote}
              aiLoading={aiLoading}
              aiError={aiError}
              suggestedTitle={suggestedTitle}
              onEdit={() => {
                setMode("edit");
                setAiError(null);
              }}
              onDeleteRequest={() => setDeleteTarget(selectedNote)}
              onSummarize={handleSummarize}
              onGenerateTags={handleGenerateTags}
              onSuggestTitle={handleSuggestTitle}
              onApplySuggestedTitle={handleApplySuggestedTitle}
              onDismissSuggestedTitle={() => setSuggestedTitle(null)}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <NotebookPen className="mb-3 h-10 w-10 text-slate-300" />
              <h2 className="text-lg font-semibold text-slate-800">
                No Note Selected
              </h2>
              <p className="mt-1 max-w-sm text-sm text-slate-500">
                Select a note from the sidebar or create a new note to start
                writing and using local AI features.
              </p>
              <button
                type="button"
                onClick={handleNewNote}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                <span>Create Your First Note</span>
              </button>
            </div>
          )}
        </div>
      </main>

      <ConfirmModal
        open={deleteTarget !== null}
        title="Delete Note"
        description={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}"? This action cannot be undone.`
            : ""
        }
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
