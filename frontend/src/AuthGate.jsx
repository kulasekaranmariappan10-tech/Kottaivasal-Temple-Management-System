import { useState } from "react";
import App from "./App";
import PublicWebsite from "./PublicWebsite";

const API = "http://127.0.0.1:8000";
const TOKEN_KEY = "temple_token";

const originalFetch = window.fetch.bind(window);

function installAuthenticatedFetch(token) {
  window.fetch = async (input, init = {}) => {
    const url =
      typeof input === "string"
        ? input
        : input instanceof URL
        ? input.toString()
        : input.url;

    if (!url.startsWith(API)) {
      return originalFetch(input, init);
    }

    const headers = new Headers(
      input instanceof Request ? input.headers : undefined
    );

    new Headers(init.headers).forEach((value, key) => {
      headers.set(key, value);
    });

    headers.set("Authorization", `Bearer ${token}`);

    const response = await originalFetch(input, {
      ...init,
      headers
    });

    if (response.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      window.location.reload();
    }

    return response;
  };
}

export default function AuthGate() {
  const [token, setToken] = useState(
    localStorage.getItem(TOKEN_KEY)
  );

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [showLogin, setShowLogin] = useState(
    window.location.pathname === "/admin"
  );

  if (token) {
    installAuthenticatedFetch(token);
    return <App />;
  }

  if (!showLogin) {
    return (
      <>
        <PublicWebsite />

        <button
          onClick={() => {
            window.history.pushState({}, "", "/admin");
            setShowLogin(true);
          }}
          style={{
            position: "fixed",
            bottom: "20px",
            left: "20px",
            background: "#211a10",
            color: "#e5bd68",
            border: "1px solid #a77b28",
            padding: "12px 18px",
            borderRadius: "8px",
            cursor: "pointer"
          }}
        >
          Admin Login
        </button>
      </>
    );
  }

  async function login(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await originalFetch(`${API}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          username: username.trim(),
          password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Invalid username or password");
      }

      if (!data.access_token) {
        throw new Error("Authentication token not received");
      }

      localStorage.setItem(TOKEN_KEY, data.access_token);
      installAuthenticatedFetch(data.access_token);

      setToken(data.access_token);
      setPassword("");

    } catch (err) {
      setError(err.message || "Backend connection failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={s.page}>
      <div style={s.glow}></div>

      <div style={s.card}>
        <button
          type="button"
          onClick={() => {
            window.history.pushState({}, "", "/");
            setShowLogin(false);
          }}
          style={s.backButton}
        >
          ← Public Website
        </button>

        <div style={s.symbol}>ॐ</div>
        <div style={s.line}></div>

        <h1 style={s.title}>KOTTAIVASAL</h1>

        <h2 style={s.temple}>KARUPPASAMY TEMPLE</h2>

        <p style={s.subtitle}>
          TEMPLE ADMINISTRATION PORTAL
        </p>

        <div style={s.line}></div>

        <form onSubmit={login}>
          <label style={s.label}>USERNAME</label>

          <input
            style={s.input}
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            required
          />

          <label style={s.label}>PASSWORD</label>

          <input
            style={s.input}
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />

          {error && <p style={s.error}>{error}</p>}

          <button
            style={s.button}
            type="submit"
            disabled={loading}
          >
            {loading ? "AUTHENTICATING..." : "SIGN IN →"}
          </button>
        </form>

        <p style={s.footer}>SECURE ADMIN ACCESS</p>

        <p style={s.copy}>
          © 2026 Kottaivasal Karuppasamy Temple
        </p>
      </div>
    </div>
  );
}

const s = {
  page: {
    minHeight: "100vh",
    background: "radial-gradient(circle at center, #30220d, #090909 75%)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
    fontFamily: "Arial, sans-serif",
    position: "relative",
    overflow: "hidden"
  },
  glow: {
    position: "absolute",
    width: "400px",
    height: "400px",
    borderRadius: "50%",
    background: "#b8892c",
    filter: "blur(180px)",
    opacity: 0.16
  },
  card: {
    position: "relative",
    width: "100%",
    maxWidth: "390px",
    padding: "42px 35px",
    border: "1px solid #a9843d",
    borderRadius: "18px",
    background: "linear-gradient(145deg, #211a10, #0d0d0d)",
    boxShadow: "0 20px 70px #000",
    color: "#f6e8c5",
    boxSizing: "border-box"
  },
  backButton: {
    background: "transparent",
    border: "none",
    color: "#e5bd68",
    cursor: "pointer",
    marginBottom: "15px"
  },
  symbol: {
    textAlign: "center",
    fontSize: "48px",
    color: "#e1b95d",
    marginBottom: "15px"
  },
  line: {
    height: "1px",
    background: "linear-gradient(90deg, transparent, #d5aa50, transparent)",
    margin: "18px 0"
  },
  title: {
    textAlign: "center",
    color: "#e5bd68",
    letterSpacing: "5px",
    fontSize: "25px",
    margin: "12px 0"
  },
  temple: {
    textAlign: "center",
    fontSize: "15px",
    letterSpacing: "2px",
    color: "#fff1d2"
  },
  subtitle: {
    textAlign: "center",
    fontSize: "10px",
    letterSpacing: "3px",
    color: "#b9a77f",
    margin: "20px 0"
  },
  label: {
    display: "block",
    fontSize: "11px",
    letterSpacing: "2px",
    color: "#d9b96d",
    margin: "20px 0 8px"
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "14px",
    background: "#17140f",
    border: "1px solid #66512e",
    borderRadius: "7px",
    color: "white",
    outline: "none",
    fontSize: "14px"
  },
  button: {
    width: "100%",
    padding: "15px",
    marginTop: "25px",
    border: "none",
    borderRadius: "7px",
    background: "linear-gradient(90deg, #a77b28, #e2bd65)",
    color: "#171109",
    fontWeight: "bold",
    letterSpacing: "2px",
    cursor: "pointer"
  },
  error: {
    color: "#ff7777",
    fontSize: "13px",
    marginTop: "15px"
  },
  footer: {
    textAlign: "center",
    color: "#c6a75d",
    fontSize: "10px",
    letterSpacing: "3px",
    marginTop: "28px"
  },
  copy: {
    textAlign: "center",
    color: "#777",
    fontSize: "10px",
    marginTop: "15px"
  }
};