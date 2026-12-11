export interface Note {
  id: number;
  title: string;
  content: string;
  summary: string | null;
  tags: string | null;
  created_at: string;
  updated_at: string;
}

export interface HealthStatus {
  status: string;
  database: string;
  ollama: string;
  model: string;
  model_available: boolean;
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/$/, "");

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {}),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (typeof data?.detail === "string") {
        message = data.detail;
      }
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

export function getHealth(): Promise<HealthStatus> {
  return request<HealthStatus>("/api/health");
}

export function listNotes(): Promise<Note[]> {
  return request<Note[]>("/api/notes");
}

export function getNote(id: number): Promise<Note> {
  return request<Note>(`/api/notes/${id}`);
}

export function createNote(payload: {
  title: string;
  content: string;
}): Promise<Note> {
  return request<Note>("/api/notes", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateNote(
  id: number,
  payload: { title?: string; content?: string }
): Promise<Note> {
  return request<Note>(`/api/notes/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteNote(id: number): Promise<{ message: string; id: number }> {
  return request<{ message: string; id: number }>(`/api/notes/${id}`, {
    method: "DELETE",
  });
}

export function summarizeNote(id: number): Promise<Note> {
  return request<Note>(`/api/notes/${id}/summarize`, {
    method: "POST",
  });
}

export function generateNoteTags(id: number): Promise<Note> {
  return request<Note>(`/api/notes/${id}/tags`, {
    method: "POST",
  });
}

export function suggestNoteTitle(
  id: number
): Promise<{ suggested_title: string }> {
  return request<{ suggested_title: string }>(
    `/api/notes/${id}/suggest-title`,
    {
      method: "POST",
    }
  );
}
