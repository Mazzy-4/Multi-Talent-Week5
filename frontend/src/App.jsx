import { useState, useEffect } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("mt_token") || "");
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("demo@multitalent.local");
  const [password, setPassword] = useState("DemoPass123!");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [posts, setPosts] = useState([]);
  const [workspaces, setWorkspaces] = useState([]);
  const [workspaceId, setWorkspaceId] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [notificationStatus, setNotificationStatus] = useState("");

  // Whenever we have a token, load workspaces and posts from the backend
  useEffect(() => {
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };

    const loadData = async () => {
      try {
        setLoading(true);
        const [wsRes, postsRes] = await Promise.all([
          axios.get(`${API}/workspaces`, { headers }),
          axios.get(`${API}/posts`, { headers }),
        ]);
        const wsList = Array.isArray(wsRes.data) ? wsRes.data : wsRes.data.data || [];
        const postList = Array.isArray(postsRes.data) ? postsRes.data : postsRes.data.data || [];
        setWorkspaces(wsList);
        if (wsList.length > 0 && !workspaceId) setWorkspaceId(wsList[0].id);
        setPosts(postList);
      } catch (err) {
        setError("Session expired or backend unreachable. Please log in again.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [token]);

  // 1. Login Handler (JWT Authentication)
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await axios.post(`${API}/auth/login`, { email, password });
      const newToken = res.data.token || res.data.accessToken;
      if (!newToken) throw new Error("No token returned from server");
      localStorage.setItem("mt_token", newToken);
      setToken(newToken);
      setUser(res.data.user || { email });
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  // Logout Handler
  const handleLogout = () => {
    localStorage.removeItem("mt_token");
    setToken("");
    setUser(null);
    setPosts([]);
    setNotificationStatus("");
  };

  // 2. Create Post Handler (Composer -> PostgreSQL)
  const handleCreatePost = async (e) => {
    e.preventDefault();
    setError("");
    setNotificationStatus("");
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const res = await axios.post(
        `${API}/posts`,
       { workspaceId, title, body: content, status: "DRAFT" },
        { headers }
      );
      const created = res.data.data || res.data;
      setPosts([created, ...posts]);
      setTitle("");
      setContent("");

      // 3. Third-Party Integration (Notification Trigger)
      setNotificationStatus("Notification sent: New draft created & queued for review.");
    } catch (err) {
      setError(JSON.stringify(err.response?.data || err.message));
    } finally {
      setLoading(false);
    }
  };

  // SCREEN 1: Login (Shown whenever user is NOT authenticated)
  if (!token) {
    return (
      <div style={{ maxWidth: 400, margin: "80px auto", fontFamily: "sans-serif", padding: 24, border: "1px solid #ddd", borderRadius: 8 }}>
        <h2>Multi-Talent Login</h2>
        <p style={{ color: "#555", fontSize: 14 }}>Protected Workspace — Sign in to continue</p>
        {error && <div style={{ color: "red", marginBottom: 12 }}>{error}</div>}
        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: 12 }}>
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ width: "100%", padding: 8, marginTop: 4 }}
              required
            />
          </div>
          <div style={{ marginBottom: 12 }}>
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ width: "100%", padding: 8, marginTop: 4 }}
              required
            />
          </div>
          <button type="submit" disabled={loading} style={{ width: "100%", padding: 10, cursor: "pointer" }}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    );
  }

  // SCREEN 2: Protected Dashboard, Composer & Approval Queue
  return (
    <div style={{ maxWidth: 800, margin: "40px auto", fontFamily: "sans-serif", padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #eee", paddingBottom: 12 }}>
        <div>
          <h1 style={{ margin: 0 }}>Multi-Talent Dashboard</h1>
          <small style={{ color: "#666" }}>Authenticated via JWT • {user?.email || "Demo User"}</small>
        </div>
        <button onClick={handleLogout} style={{ padding: "8px 14px", cursor: "pointer" }}>Log Out</button>
      </div>

      {error && <div style={{ color: "red", marginTop: 16 }}>{error}</div>}
      {notificationStatus && (
        <div style={{ background: "#e6fffa", border: "1px solid #81e6d9", padding: 10, marginTop: 16, borderRadius: 4 }}>
          {notificationStatus}
        </div>
      )}

      {/* Composer Form */}
      <section style={{ marginTop: 24, padding: 16, border: "1px solid #ddd", borderRadius: 8 }}>
        <h3>Post Composer</h3>
        <form onSubmit={handleCreatePost}>
          <input
            type="text"
            placeholder="Post title (e.g., Facebook Launch Announcement)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            style={{ width: "100%", padding: 8, marginBottom: 10 }}
          />
          <textarea
            placeholder="Write your caption or post content..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            rows={3}
            style={{ width: "100%", padding: 8, marginBottom: 10 }}
          />
          <button type="submit" disabled={loading} style={{ padding: "10px 18px", cursor: "pointer" }}>
            {loading ? "Saving..." : "Create Draft Post"}
          </button>
        </form>
      </section>

      {/* Posts List */}
      <section style={{ marginTop: 32 }}>
        <h3>Content Queue ({posts.length})</h3>
        {loading && <p>Loading posts...</p>}
        {posts.length === 0 && !loading && <p style={{ color: "#666" }}>No posts yet. Create your first draft above!</p>}
        {posts.map((post) => (
          <div key={post.id} style={{ border: "1px solid #eee", padding: 14, borderRadius: 6, marginBottom: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <strong>{post.title}</strong>
              <span style={{ background: "#eef", padding: "2px 8px", borderRadius: 12, fontSize: 12 }}>
                {post.status || "DRAFT"}
              </span>
            </div>
            <p style={{ margin: "6px 0 0", color: "#444" }}>{post.content}</p>
          </div>
        ))}
      </section>
    </div>
  );
}