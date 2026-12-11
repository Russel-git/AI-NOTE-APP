# AI Notes App

A Dockerized AI Notes application built with **Next.js**, **FastAPI**, **PostgreSQL**, and **Ollama** (local LLM).

## Architecture

- **frontend** (`http://localhost:3000`): Next.js App Router UI. Communicates only with the FastAPI backend.
- **backend** (`http://localhost:8000`): FastAPI REST API + Swagger docs (`/docs`). Connects to `db:5432` and `http://ollama:11434` by Docker Compose service name.
- **db**: PostgreSQL 16 with persistent named volume `pgdata`.
- **ollama**: Local Ollama AI runtime with persistent named volume `ollama_data`.

## Quick Start

1. Copy `.env.example` to `.env` (already provided for local use; `.env` is gitignored):
   ```bash
   cp .env.example .env
   ```

2. Build and start all four containers:
   ```bash
   docker compose up --build
   ```

3. Pull the local AI model into the `ollama` container (first time only; saved in `ollama_data` volume):
   ```bash
   docker compose exec ollama ollama pull qwen2.5:1.5b
   ```

4. Open the app:
   - **Frontend**: http://localhost:3000
   - **API Docs (Swagger)**: http://localhost:8000/docs
   - **Health Check**: http://localhost:8000/api/health

## Features

### Notes CRUD
- Create, list (newest first), view, edit, and delete notes (with confirmation modal).

### Local AI Features (Ollama)
- **Summarize Note** (`POST /api/notes/{id}/summarize`): Generates and saves a 1–3 sentence summary.
- **Generate Tags** (`POST /api/notes/{id}/tags`): Generates and saves 3–5 relevant tags.
- **Suggest Title** (`POST /api/notes/{id}/suggest-title`): Suggests a concise title you can apply with one click.

> If Ollama is unavailable or the model is not pulled yet, the app displays a friendly error message while keeping all Notes CRUD features fully functional.
# AI-NOTE-APP
# AI-NOTE-APP
