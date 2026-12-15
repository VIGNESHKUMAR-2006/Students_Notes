import { useEffect, useState } from "react";

const emptyForm = { title: "", content: "", subject: "" };

export default function NoteForm({ note, onSave, onCancel, busy }) {
  const [form, setForm] = useState(emptyForm);
  const [pdf, setPdf] = useState(null);

  useEffect(() => {
    setForm(note ? {
      title: note.title,
      content: note.content,
      subject: note.subject,
    } : emptyForm);
    setPdf(null);
  }, [note]);

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function submit(event) {
    event.preventDefault();
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, value));
    if (pdf) data.append("pdf", pdf);
    onSave(data, note?._id);
  }

  return (
    <form className="note-form" onSubmit={submit}>
      <h2>{note ? "Edit note" : "Create a note"}</h2>
      <label>
        Title
        <input name="title" value={form.title} onChange={update} maxLength="120" required />
      </label>
      <label>
        Subject
        <input name="subject" value={form.subject} onChange={update} maxLength="80" required />
      </label>
      <label>
        Content
        <textarea name="content" value={form.content} onChange={update} maxLength="100000" rows="6" required />
      </label>
      <label>
        PDF attachment (optional, max 5 MB)
        <input type="file" accept="application/pdf" onChange={(event) => setPdf(event.target.files[0])} />
      </label>
      <div className="form-actions">
        <button type="button" className="secondary" onClick={onCancel} disabled={busy}>Cancel</button>
        <button type="submit" disabled={busy}>{busy ? "Saving..." : "Save note"}</button>
      </div>
    </form>
  );
}
