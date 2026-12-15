import { useEffect, useRef, useState } from "react";
import api from "../api";

const MAX_NOTE_CONTENT = 100000;

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [document, setDocument] = useState(null);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saveStatus, setSaveStatus] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  function selectDocument(event) {
    setDocument(event.target.files[0] || null);
    setMessages([]);
    setError("");
    setSaveStatus("");
  }

  async function askQuestion(event) {
    event.preventDefault();
    const trimmedQuestion = question.trim();
    if (!document || !trimmedQuestion || loading) return;

    const userMessage = { role: "user", content: trimmedQuestion };
    setMessages((current) => [...current, userMessage]);
    setQuestion("");
    setLoading(true);
    setError("");
    setSaveStatus("");

    try {
      const formData = new FormData();
      formData.append("document", document);
      formData.append("question", trimmedQuestion);
      formData.append("history", JSON.stringify(messages.slice(-10)));
      const { data } = await api.post("/chat", formData, { timeout: 120000 });
      setMessages((current) => [
        ...current,
        { role: "assistant", content: data.answer },
      ]);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not answer that question");
    } finally {
      setLoading(false);
    }
  }

  async function saveChat() {
    if (!messages.length || !document) return;

    const transcript = [
      `AI chat about ${document.name}`,
      "",
      ...messages.map((message) => (
        `${message.role === "user" ? "You" : "AI"}: ${message.content}`
      )),
    ].join("\n");

    if (transcript.length > MAX_NOTE_CONTENT) {
      setSaveStatus("This chat is too long to save as one note.");
      return;
    }

    setSaveStatus("Saving...");
    setError("");
    try {
      const formData = new FormData();
      formData.append("title", `AI Chat: ${document.name}`.slice(0, 120));
      formData.append("subject", "AI Chat");
      formData.append("content", transcript);
      await api.post("/notes", formData);
      setSaveStatus("Chat saved as a note.");
    } catch (requestError) {
      setSaveStatus("");
      setError(requestError.response?.data?.message || "Could not save the chat");
    }
  }

  return (
    <div className={`chatbot ${open ? "chatbot-open" : ""}`}>
      {open && (
        <section className="chatbot-panel" aria-label="Document AI chat">
          <header className="chatbot-header">
            <div>
              <strong>Document AI</strong>
              <small>Answers only from your upload</small>
            </div>
            <button
              type="button"
              className="chatbot-close"
              onClick={() => setOpen(false)}
              aria-label="Close document AI"
            >
              ×
            </button>
          </header>

          <div className="chatbot-content">
            <label className="chatbot-upload">
              Upload document
              <input
                type="file"
                accept=".pdf,.txt,.docx,application/pdf,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={selectDocument}
              />
            </label>
            {document && <p className="chatbot-file">{document.name}</p>}

            <div className="chatbot-messages" aria-live="polite">
              {!messages.length && (
                <p className="chatbot-empty">
                  Upload a PDF, TXT, or DOCX, then ask a question about it.
                </p>
              )}
              {messages.map((message, index) => (
                <p
                  key={`${message.role}-${index}`}
                  className={`chatbot-message chatbot-message-${message.role}`}
                >
                  {message.content}
                </p>
              ))}
              {loading && <p className="chatbot-message chatbot-message-assistant">Thinking...</p>}
              <div ref={messagesEndRef} />
            </div>

            {error && <p className="chatbot-error">{error}</p>}
            {saveStatus && <p className="chatbot-status">{saveStatus}</p>}

            <form className="chatbot-form" onSubmit={askQuestion}>
              <input
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Ask about this document..."
                aria-label="Question about the uploaded document"
                maxLength="2000"
                disabled={!document || loading}
              />
              <button type="submit" disabled={!document || !question.trim() || loading}>
                Send
              </button>
            </form>

            <button
              type="button"
              className="chatbot-save secondary"
              onClick={saveChat}
              disabled={!messages.length || saveStatus === "Saving..."}
            >
              Save entire chat as note
            </button>
          </div>
        </section>
      )}

      <button
        type="button"
        className="chatbot-toggle"
        onClick={() => setOpen((current) => !current)}
        aria-label={open ? "Close document AI" : "Open document AI"}
        aria-expanded={open}
      >
        {open ? "×" : "AI"}
      </button>
    </div>
  );
}
