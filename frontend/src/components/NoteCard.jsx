import { useState } from "react";
import ChatViewModal from "./ChatViewModal";

export default function NoteCard({ note, onEdit, onDelete, onLike, deleting }) {
  const [likes, setLikes] = useState(note.likes || 0);
  const [liking, setLiking] = useState(false);
  const [likeError, setLikeError] = useState("");
  const [chatViewOpen, setChatViewOpen] = useState(false);
  const isChatNote = note.subject === "AI Chat";

  async function handleLike() {
    setLiking(true);
    setLikeError("");
    try {
      const updated = await onLike(note._id);
      setLikes(updated.likes);
    } catch {
      setLikeError("Could not update likes.");
    } finally {
      setLiking(false);
    }
  }

  const baseUrl = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");

  return (
    <article className="note-card">
      <div className="note-card-header">
        <span className="subject-tag">{note.subject}</span>
        <time>{new Date(note.createdAt).toLocaleDateString()}</time>
      </div>
      <h2>{note.title}</h2>
      {isChatNote ? (
        <p className="chat-note-preview">
          Full AI chat saved. Open the separate chat view to read the complete conversation.
        </p>
      ) : (
        <p>{note.content}</p>
      )}
      {note.pdfUrl && (
        <a className="pdf-link" href={`${baseUrl}${note.pdfUrl}`} target="_blank" rel="noreferrer">
          View PDF attachment
        </a>
      )}
      {likeError && <p className="error-text">{likeError}</p>}
      <div className="note-actions">
        <button className="like-button" onClick={handleLike} disabled={liking}>
          {liking ? "Updating..." : `♥ ${likes}`}
        </button>
        <div>
          {isChatNote && (
            <button className="secondary" onClick={() => setChatViewOpen(true)}>
              View chat
            </button>
          )}
          <button className="secondary" onClick={() => onEdit(note)}>Edit</button>
          <button className="danger" onClick={() => onDelete(note._id)} disabled={deleting}>
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
      {chatViewOpen && (
        <ChatViewModal note={note} onClose={() => setChatViewOpen(false)} />
      )}
    </article>
  );
}
