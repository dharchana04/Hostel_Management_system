import { useState } from "react";

const emptyRoom = { no: "", block: "", capacity: "", time: "" };

function RoomForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(
    initial
      ? {
          no: initial.no ?? "",
          block: initial.block ?? "",
          capacity: initial.capacity ?? "",
          time: initial.time ?? "",
        }
      : emptyRoom
  );
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    const ok = await onSave({
      no: Number(form.no),
      block: Number(form.block),
      capacity: Number(form.capacity),
      time: form.time,
    });
    setSubmitting(false);
    if (ok && !initial) setForm(emptyRoom);
  };

  return (
    <form className="room-form" onSubmit={handleSubmit}>
      <div className="form-heading">
        <div>
          <span className="eyebrow">{initial ? "Update" : "Create"}</span>
          <h2>{initial ? "Edit room" : "Add a room"}</h2>
        </div>
        {initial && (
          <button type="button" className="icon-button" onClick={onCancel} aria-label="Close form">
            ×
          </button>
        )}
      </div>
      <div className="form-grid">
        <label>
          Room number
          <input name="no" type="number" min="1" value={form.no} onChange={handleChange} required />
        </label>
        <label>
          Block
          <input name="block" type="number" min="1" value={form.block} onChange={handleChange} required />
        </label>
        <label>
          Capacity
          <input name="capacity" type="number" min="1" value={form.capacity} onChange={handleChange} required />
        </label>
        <label>
          Availability time
          <input name="time" value={form.time} onChange={handleChange} placeholder="e.g. 2026-07-01" required />
        </label>
      </div>
      <div className="form-actions">
        {initial && (
          <button type="button" className="button secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="button primary" disabled={submitting}>
          {submitting ? "Saving..." : initial ? "Save changes" : "Add room"}
        </button>
      </div>
    </form>
  );
}

export default RoomForm;
