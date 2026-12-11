import os
import httpx

OLLAMA_URL = os.getenv("OLLAMA_URL", "http://ollama:11434").rstrip("/")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "qwen2.5:1.5b")


class AIServiceError(Exception):
    """Raised when the local Ollama service cannot fulfill a request."""


async def ask_ai(prompt: str) -> str:
    """Send a prompt to the local Ollama instance and return the response text."""
    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(
                f"{OLLAMA_URL}/api/generate",
                json={
                    "model": OLLAMA_MODEL,
                    "prompt": prompt,
                    "stream": False,
                },
            )
            response.raise_for_status()
            data = response.json()
            text = (data.get("response") or "").strip()
            if not text:
                raise AIServiceError("AI returned an empty response.")
            return text
    except httpx.TimeoutException as exc:
        raise AIServiceError(
            "AI is taking too long to respond. Please try again."
        ) from exc
    except httpx.ConnectError as exc:
        raise AIServiceError(
            "AI is currently unavailable. Could not connect to Ollama."
        ) from exc
    except httpx.HTTPStatusError as exc:
        detail = ""
        try:
            detail = exc.response.json().get("error", "")
        except Exception:
            detail = exc.response.text
        if "not found" in detail.lower():
            raise AIServiceError(
                f"AI model '{OLLAMA_MODEL}' is not downloaded yet. "
                f"Run: docker compose exec ollama ollama pull {OLLAMA_MODEL}"
            ) from exc
        raise AIServiceError(
            f"AI is currently unavailable (status {exc.response.status_code})."
        ) from exc
    except AIServiceError:
        raise
    except Exception as exc:
        raise AIServiceError("AI is currently unavailable.") from exc


async def check_ollama_health() -> tuple[bool, bool]:
    """Return (ollama_reachable, model_available)."""
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(f"{OLLAMA_URL}/api/tags")
            response.raise_for_status()
            models = response.json().get("models", [])
            names = [m.get("name", "") for m in models]
            model_found = any(
                name == OLLAMA_MODEL or name.startswith(f"{OLLAMA_MODEL}:")
                for name in names
            )
            return True, model_found
    except Exception:
        return False, False


async def summarize_note(content: str) -> str:
    """Generate a concise 1-3 sentence summary of a note."""
    prompt = (
        "Summarize the following note in 1 to 3 clear, concise sentences. "
        "Return only the summary text without any preamble.\n\n"
        f"{content}"
    )
    return await ask_ai(prompt)


async def generate_tags(title: str, content: str) -> str:
    """Suggest 3-5 short comma-separated tags for a note."""
    prompt = (
        "Generate 3 to 5 short, relevant tags (keywords) for the following note. "
        "Return ONLY a comma-separated list of lowercase tags (for example: "
        "docker, fastapi, cloud). No explanations or bullet points.\n\n"
        f"Title: {title}\nContent:\n{content}"
    )
    raw = await ask_ai(prompt)
    cleaned = raw.replace("\n", ",").strip().strip(".")
    tags = [t.strip().lstrip("#-") for t in cleaned.split(",") if t.strip()]
    result = ", ".join(tags[:5])
    return result[:255]


async def suggest_title(content: str) -> str:
    """Generate a short, descriptive title for a note."""
    prompt = (
        "Suggest a short, clear title (3 to 8 words) for the following note. "
        "Return ONLY the title text without quotes or extra explanation.\n\n"
        f"{content}"
    )
    raw = await ask_ai(prompt)
    cleaned = raw.splitlines()[0].strip().strip('"\'')
    return cleaned[:255]
