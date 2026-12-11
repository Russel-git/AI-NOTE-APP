"use client";

import { useState, useEffect } from "react";
import { Save, X } from "lucide-react";
import type { Note } from "@/lib/api";

interface NoteFormProps {
  initialNote?: Note | null;
  saving: boolean;
  onSave: (payload: { title: string; content: string }) => Promise<void>;
  onCancel: () => void;
}

export function NoteForm({
  initialNote,
  saving,
  onSave,
  onCancel,
}: NoteFormProps) {
  const [title, setTitle] = useState(initialNote?.title ?? "");
  const [content, setContent] = useState(initialNote?.content ?? "");
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    setTitle(initialNote?.title ?? "");
    setContent(initialNote?.content ?? "");
    setValidationError(null);
  }, [initialNote]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setValidationError("Both title and content are required.");
      return;
    }
    setValidationError(null);
    await onSave({ title: title.trim(), content: content.trim() });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
    >
      <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
        <h2 className="text-lg font-semibold text-slate-900">
          {initialNote ? "Edit Note" : "Create New Note"}
        </h2>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
        >
          <X className="h-4 w-4" />
          <span>Cancel</span>
        </button>
      </div>

      {validationError && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {validationError}
        </div>
      )}

      <div className="space-y-4 flex-1 flex flex-col">
        <div>
          <label
            htmlFor="note-title"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Title
          </label>
          <input
            id="note-title"
            type="text"
            maxLength={255}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter note title..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-1 flex-col">
          <label
            htmlFor="note-content"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Content
          </label>
          <textarea
            id="note-content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your note here..."
            rows={12}
            className="w-full flex-1 resize-y rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? "Saving..." : "Save Note"}</span>
        </button>
      </div>
    </form>
  );
}
