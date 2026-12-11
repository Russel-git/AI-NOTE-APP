"use client";

import { RefreshCw } from "lucide-react";
import type { HealthStatus } from "@/lib/api";

interface HealthBadgeProps {
  health: HealthStatus | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

export function HealthBadge({
  health,
  loading,
  error,
  onRefresh,
}: HealthBadgeProps) {
  const dbOk = health?.database === "connected";
  const aiOk = health?.ollama === "connected" && health?.model_available;
  const aiReachable = health?.ollama === "connected";

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <div
        className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium ${
          error || !dbOk
            ? "border-red-200 bg-red-50 text-red-700"
            : "border-emerald-200 bg-emerald-50 text-emerald-700"
        }`}
      >
        <span
          className={`h-2 w-2 rounded-full ${
            error || !dbOk ? "bg-red-500" : "bg-emerald-500"
          }`}
        />
        <span>DB: {error ? "unreachable" : health?.database || "checking"}</span>
      </div>

      <div
        className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium ${
          aiOk
            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
            : aiReachable
              ? "border-amber-200 bg-amber-50 text-amber-700"
              : "border-slate-200 bg-slate-100 text-slate-600"
        }`}
        title={
          health
            ? `Model: ${health.model} (${health.model_available ? "ready" : "not pulled"})`
            : "Checking Ollama status"
        }
      >
        <span
          className={`h-2 w-2 rounded-full ${
            aiOk
              ? "bg-emerald-500"
              : aiReachable
                ? "bg-amber-500"
                : "bg-slate-400"
          }`}
        />
        <span>
          AI:{" "}
          {error
            ? "unreachable"
            : aiOk
              ? health?.model
              : aiReachable
                ? `${health?.model} (not pulled)`
                : "offline"}
        </span>
      </div>

      <button
        type="button"
        onClick={onRefresh}
        disabled={loading}
        className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
        title="Refresh system health"
      >
        <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
        <span>Refresh</span>
      </button>
    </div>
  );
}
