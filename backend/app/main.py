from contextlib import asynccontextmanager
from typing import List

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session

from . import ai, models, schemas
from .database import Base, engine, get_db


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Create database tables on application startup."""
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="AI Notes App API",
    description="Dockerized FastAPI backend with PostgreSQL and local Ollama AI",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _get_note_or_404(db: Session, note_id: int) -> models.Note:
    note = db.query(models.Note).filter(models.Note.id == note_id).first()
    if not note:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Note with id {note_id} not found.",
        )
    return note


@app.get("/api/health", response_model=schemas.HealthResponse)
async def health_check(db: Session = Depends(get_db)):
    """Report connectivity to PostgreSQL and Ollama."""
    db_status = "connected"
    try:
        db.execute(text("SELECT 1"))
    except Exception:
        db_status = "disconnected"

    ollama_ok, model_ok = await ai.check_ollama_health()
    ollama_status = "connected" if ollama_ok else "disconnected"
    overall = "ok" if db_status == "connected" and ollama_ok else "degraded"

    return schemas.HealthResponse(
        status=overall,
        database=db_status,
        ollama=ollama_status,
        model=ai.OLLAMA_MODEL,
        model_available=model_ok,
    )


@app.get("/api/notes", response_model=List[schemas.NoteResponse])
def list_notes(db: Session = Depends(get_db)):
    """List all notes ordered newest first."""
    return (
        db.query(models.Note)
        .order_by(models.Note.created_at.desc(), models.Note.id.desc())
        .all()
    )


@app.post(
    "/api/notes",
    response_model=schemas.NoteResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_note(payload: schemas.NoteCreate, db: Session = Depends(get_db)):
    """Create a new note."""
    note = models.Note(
        title=payload.title.strip(),
        content=payload.content.strip(),
    )
    db.add(note)
    db.commit()
    db.refresh(note)
    return note


@app.get("/api/notes/{note_id}", response_model=schemas.NoteResponse)
def get_note(note_id: int, db: Session = Depends(get_db)):
    """Get a single note by ID."""
    return _get_note_or_404(db, note_id)


@app.put("/api/notes/{note_id}", response_model=schemas.NoteResponse)
def update_note(
    note_id: int, payload: schemas.NoteUpdate, db: Session = Depends(get_db)
):
    """Update an existing note's title and/or content."""
    note = _get_note_or_404(db, note_id)
    if payload.title is not None:
        note.title = payload.title.strip()
    if payload.content is not None:
        note.content = payload.content.strip()
    db.commit()
    db.refresh(note)
    return note


@app.delete("/api/notes/{note_id}")
def delete_note(note_id: int, db: Session = Depends(get_db)):
    """Delete a note by ID."""
    note = _get_note_or_404(db, note_id)
    db.delete(note)
    db.commit()
    return {"message": "Note deleted", "id": note_id}


@app.post("/api/notes/{note_id}/summarize", response_model=schemas.NoteResponse)
async def summarize_note(note_id: int, db: Session = Depends(get_db)):
    """Generate and save a 1-3 sentence AI summary for a note."""
    note = _get_note_or_404(db, note_id)
    try:
        summary = await ai.summarize_note(note.content)
    except ai.AIServiceError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc

    note.summary = summary
    db.commit()
    db.refresh(note)
    return note


@app.post("/api/notes/{note_id}/tags", response_model=schemas.NoteResponse)
async def generate_note_tags(note_id: int, db: Session = Depends(get_db)):
    """Generate and save 3-5 AI tags for a note."""
    note = _get_note_or_404(db, note_id)
    try:
        tags = await ai.generate_tags(note.title, note.content)
    except ai.AIServiceError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc

    note.tags = tags
    db.commit()
    db.refresh(note)
    return note


@app.post(
    "/api/notes/{note_id}/suggest-title",
    response_model=schemas.SuggestTitleResponse,
)
async def suggest_note_title(note_id: int, db: Session = Depends(get_db)):
    """Suggest an AI-generated title based on the note's content."""
    note = _get_note_or_404(db, note_id)
    try:
        suggested = await ai.suggest_title(note.content)
    except ai.AIServiceError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc

    return schemas.SuggestTitleResponse(suggested_title=suggested)
