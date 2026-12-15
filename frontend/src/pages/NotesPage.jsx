import { useEffect, useMemo, useState } from "react";
import api from "../api";
import ErrorBanner from "../components/ErrorBanner";
import NoteCard from "../components/NoteCard";
import NoteForm from "../components/NoteForm";
import Spinner from "../components/Spinner";

export default function NotesPage() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("");
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);

  async function loadNotes() {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/notes");
      setNotes(data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load notes");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotes();
  }, []);

  async function saveNote(formData, id) {
    setBusy(true);
    setError("");
    try {
      const { data } = id
        ? await api.put(`/notes/${id}`, formData)
        : await api.post("/notes", formData);
      setNotes((current) => id
        ? current.map((note) => note._id === id ? data : note)
        : [data, ...current]);
      setShowForm(false);
      setEditing(null);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not save the note");
    } finally {
      setBusy(false);
    }
  }

  async function deleteNote(id) {
    if (!window.confirm("Delete this note?")) return;
    setError("");
    setDeletingId(id);
    try {
      await api.delete(`/notes/${id}`);
      setNotes((current) => current.filter((note) => note._id !== id));
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not delete the note");
    } finally {
      setDeletingId("");
    }
  }

  async function likeNote(id) {
    try {
      const { data } = await api.patch(`/notes/${id}/like`);
      setNotes((current) => current.map((note) => note._id === id ? data : note));
      return data;
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not update likes");
      throw requestError;
    }
  }

  const subjects = useMemo(
    () => [...new Set(notes.map((note) => note.subject))].sort(),
    [notes],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return notes.filter((note) => {
      const matchesSearch = !query ||
        note.title.toLowerCase().includes(query) ||
        note.content.toLowerCase().includes(query);
      return matchesSearch && (!subject || note.subject === subject);
    });
  }, [notes, search, subject]);

  function edit(note) {
    setEditing(note);
    setShowForm(true);
  }

  return (
    <main className="page notes-page">
      <header className="page-heading">
        <div>
          <h1>Your notes</h1>
          <p>Search, filter, edit, and attach study PDFs.</p>
        </div>
        <button onClick={() => { setEditing(null); setShowForm(true); }}>+ New note</button>
      </header>
      <ErrorBanner message={error} />
      {showForm && (
        <NoteForm
          note={editing}
          onSave={saveNote}
          onCancel={() => { setShowForm(false); setEditing(null); }}
          busy={busy}
        />
      )}
      <div className="filters">
        <input
          type="search"
          placeholder="Search title or content..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Search notes"
        />
        <select value={subject} onChange={(event) => setSubject(event.target.value)} aria-label="Filter by subject">
          <option value="">All subjects</option>
          {subjects.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </div>
      {loading ? <Spinner label="Loading your notes..." /> : (
        <section className="notes-grid">
          {filtered.map((note) => (
            <NoteCard
              key={note._id}
              note={note}
              onEdit={edit}
              onDelete={deleteNote}
              onLike={likeNote}
              deleting={deletingId === note._id}
            />
          ))}
          {!filtered.length && <p className="empty-state">No notes match your filters.</p>}
        </section>
      )}
    </main>
  );
}
