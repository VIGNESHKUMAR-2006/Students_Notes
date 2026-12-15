import { useEffect, useRef } from "react";

export default function ChatViewModal({ note, onClose }) {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="chat-view-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="chat-view-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="chat-view-title"
      >
        <header className="chat-view-header">
          <div>
            <span className="subject-tag">{note.subject}</span>
            <h2 id="chat-view-title">{note.title}</h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="chat-view-close"
            onClick={onClose}
            aria-label="Close full chat"
          >
            ×
          </button>
        </header>
        <div className="chat-view-scroll">
          <pre>{note.content}</pre>
        </div>
      </section>
    </div>
  );
}
