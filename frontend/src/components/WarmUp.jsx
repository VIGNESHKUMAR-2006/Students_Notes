import { useEffect, useState } from "react";
import axios from "axios";

export default function WarmUp() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    axios
      .get("https://jsonplaceholder.typicode.com/users")
      .then(({ data }) => {
        if (active) setUsers(data);
      })
      .catch(() => {
        if (active) setError("Could not load sample users.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="page warm-up">
      <h1>React Warm-Up</h1>
      <p>This starter uses <code>useEffect</code> to fetch sample users.</p>
      {loading && <p>Loading users...</p>}
      {error && <p className="error-text">{error}</p>}
      <ul className="user-list">
        {users.map((user) => (
          <li key={user.id}>{user.name} — {user.email}</li>
        ))}
      </ul>
    </section>
  );
}
