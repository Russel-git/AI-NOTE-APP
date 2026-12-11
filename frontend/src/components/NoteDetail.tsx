"use client";

import { useState, useEffect } from "react";
import {
  Pencil,
  Trash2,
  Sparkles,
  Tags,
  Heading,
  Loader2,
  AlertCircle,
  Check,
} from "lucide-react";
import type { Note } from "@/lib/api";

interface NoteDetailProps {
  note: Note;
  aiLoading: "summarize" | "tags" | "title" | null;
  aiError: string | null;
  suggestedTitle: string | null;
  onEdit: () => void;
  onDeleteRequest: () => void;
  onSummarize: () => void;
  onGenerateTags: () => void;
  onSuggestTitle: () => void;
  onApplySuggestedTitle: (title: string) => void;
  onDismissSuggestedTitle: () => void;
}

export function NoteDetail({
  note,
  aiLoading,
  aiError,
  suggestedTitle,
  onEdit,
  onDeleteRequest,
  onSummarize,
  onGenerateTags,
  onSuggestTitle,
  onApplySuggestedTitle,
  onDismissSuggestedTitle,
}: NoteDetailProps) {
  const [applyingTitle, setApplyingTitle] = useState(false);

  useEffect(() => {
    setApplyingTitle(false);
  }, [note.id, suggestedTitle]);

  const tags = note.tags
    ? note.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 break-words">
            {note.title}
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Created {new Date(note.created_at).toLocaleString()} &middot;
            Updated {new Date(note.updated_at).toLocaleString()}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Pencil className="h-4 w-4" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={onDeleteRequest}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-sm font-medium text-red-700 transition hover:bg-red-100"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* AI Actions Toolbar */}
      <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3">
        <span className="mr-1 text-xs font-semibold tracking-wide text-indigo-700 uppercase">
          Local AI
        </span>

        <button
          type="button"
          onClick={onSummarize}
          disabled={aiLoading !== null}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {aiLoading === "summarize" ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
          <span>
            {aiLoading === "summarize" ? "Summarizing..." : "Summarize Note"}
          </span>
        </button>

        <button
          type="button"
          onClick={onGenerateTags}
          disabled={aiLoading !== null}
          className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50 disabled:opacity-60"
        >
          {aiLoading === "tags" ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Tags className="h-3.5 w-3.5" />
          )}
          <span>
            {aiLoading === "tags" ? "Generating Tags..." : "Generate Tags"}
          </span>
        </button>

        <button
          type="button"
          onClick={onSuggestTitle}
          disabled={aiLoading !== null}
          className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50 disabled:opacity-60"
        >
          {aiLoading === "title" ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Heading className="h-3.5 w-3.5" />
          )}
          <span>
            {aiLoading === "title" ? "Thinking..." : "Suggest Title"}
          </span>
        </button>
      </div>

      {/* AI Error Message */}
      {aiError && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>{aiError}</span>
        </div>
      )}

      {/* Suggested Title Banner */}
      {suggestedTitle && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-sm">
          <div>
            <span className="font-semibold text-indigo-900">
              Suggested Title:{" "}
            </span>
            <span className="text-indigo-800">{suggestedTitle}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={applyingTitle}
              onClick={async () => {
                setApplyingTitle(true);
                await onApplySuggestedTitle(suggestedTitle);
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
            >
              <Check className="h-3.5 w-3.5" />
              <span>{applyingTitle ? "Applying..." : "Apply Title"}</span>
            </button>
            <button
              type="button"
              onClick={onDismissSuggestedTitle}
              className="rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-indigo-100"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* AI Summary Card */}
      {note.summary && (
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase">
            <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
            <span>AI Summary</span>
          </div>
          <p className="text-sm leading-relaxed text-slate-700">
            {note.summary}
          </p>
        </div>
      )}

      {/* AI Tags */}
      {tags.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-slate-400">Tags:</span>
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Note Content */}
      <div className="mt-5 flex-1 overflow-y-auto border-t border-slate-100 pt-5">
        <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
          {note.content}
        </div>
      </div>
    </div>
  );
}
