import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import RoomForm from "../components/RoomForm";

function Rooms({ adminPage = false }) {
  const { isAdmin, user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadRooms = async () => {
    try {
      const { data } = await api.get("/rooms");
      setRooms(data);
      setError("");
    } catch {
      setError("Could not load rooms from the backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    api
      .get("/rooms")
      .then(({ data }) => {
        if (active) {
          setRooms(data);
          setError("");
        }
      })
      .catch(() => {
        if (active) setError("Could not load rooms from the backend.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (room) => {
    try {
      if (editing) {
        await api.put(`/rooms/${editing.id}`, room);
      } else {
        await api.post("/rooms", room);
      }
      setEditing(null);
      setShowForm(false);
      await loadRooms();
      return true;
    } catch (err) {
      setError(err.response?.status === 403 ? "Only administrators can manage rooms." : "The room could not be saved.");
      return false;
    }
  };

  const handleDelete = async (room) => {
    if (!window.confirm(`Delete room ${room.no}?`)) return;
    try {
      await api.delete(`/rooms/${room.id}`);
      await loadRooms();
    } catch (err) {
      setError(err.response?.status === 403 ? "Only administrators can manage rooms." : "The room could not be deleted.");
    }
  };

  const filteredRooms = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return rooms;
    return rooms.filter((room) =>
      [room.no, room.block, room.capacity, room.time]
        .some((value) => String(value ?? "").toLowerCase().includes(term))
    );
  }, [rooms, search]);

  const totalCapacity = rooms.reduce((total, room) => total + (Number(room.capacity) || 0), 0);

  return (
    <div className="dashboard">
      <header className="page-header">
        <div>
          <span className="eyebrow">{adminPage ? "Admin panel" : "Hostel overview"}</span>
          <h1>{adminPage ? "Manage rooms" : "Rooms"}</h1>
          <p>
            {adminPage
              ? "Add, update, or remove hostel rooms."
              : `Welcome back, ${user?.username}. Manage available hostel rooms.`}
          </p>
        </div>
        {isAdmin && (
          <button
            className="button primary"
            onClick={() => {
              setEditing(null);
              setShowForm((visible) => !visible);
            }}
          >
            <span aria-hidden="true">＋</span> Add room
          </button>
        )}
      </header>

      {error && (
        <div className="alert" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => setError("")} aria-label="Dismiss">×</button>
        </div>
      )}

      <section className="stats" aria-label="Room summary">
        <article>
          <span className="stat-icon rooms-icon">▦</span>
          <div><p>Total rooms</p><strong>{rooms.length}</strong></div>
        </article>
        <article>
          <span className="stat-icon capacity-icon">◉</span>
          <div><p>Total capacity</p><strong>{totalCapacity}</strong></div>
        </article>
        <article>
          <span className="stat-icon role-icon">◆</span>
          <div><p>Access level</p><strong>{isAdmin ? "Admin" : "Resident"}</strong></div>
        </article>
      </section>

      {showForm && isAdmin && (
        <section className="panel form-panel">
          <RoomForm
            key={editing?.id ?? "new"}
            initial={editing}
            onSave={handleSave}
            onCancel={() => {
              setEditing(null);
              setShowForm(false);
            }}
          />
        </section>
      )}

      <section className="panel">
        <div className="table-toolbar">
          <div>
            <h2>Room directory</h2>
            <p>{filteredRooms.length} of {rooms.length} rooms</p>
          </div>
          <label className="search">
            <span aria-hidden="true">⌕</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search rooms"
              aria-label="Search rooms"
            />
          </label>
        </div>

        {loading ? (
          <div className="loading">Loading rooms...</div>
        ) : filteredRooms.length === 0 ? (
          <div className="empty-state">
            <span>⌂</span>
            <h3>{rooms.length ? "No matching rooms" : "No rooms available"}</h3>
            <p>{rooms.length ? "Try a different search term." : "Rooms added in the backend will appear here."}</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Room</th>
                  <th>Block</th>
                  <th>Capacity</th>
                  <th>Availability</th>
                  {isAdmin && <th className="actions-heading">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filteredRooms.map((room) => (
                  <tr key={room.id}>
                    <td><span className="room-number">R-{room.no}</span></td>
                    <td><span className="block-label">Block {room.block}</span></td>
                    <td>{room.capacity} {room.capacity === 1 ? "person" : "people"}</td>
                    <td><span className="status-dot" />{room.time}</td>
                    {isAdmin && (
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="table-button"
                            onClick={() => {
                              setEditing(room);
                              setShowForm(true);
                            }}
                          >
                            Edit
                          </button>
                          <button type="button" className="table-button delete" onClick={() => handleDelete(room)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Rooms;
