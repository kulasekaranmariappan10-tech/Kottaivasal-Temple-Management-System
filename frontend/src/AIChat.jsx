import { useState } from "react";
import "./AIChat.css";

const API = "http://127.0.0.1:8000";

export default function AIChat() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  async function sendMessage(e) {
    e.preventDefault();

    if (!message.trim() || loading) return;

    const userMessage = message.trim();

    setMessages((prev) => [
      ...prev,
      { role: "user", text: userMessage },
    ]);

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API}/ai/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: userMessage }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "AI request failed");
      }

      setMessages((prev) => [
        ...prev,
        { role: "ai", text: data.answer },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: `Error: ${error.message}` },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="ai-chat-container">
      <div className="ai-chat-header">
        <h2>🤖 AI Temple Assistant</h2>
        <p>கோவில் தொடர்பான கேள்விகளைக் கேளுங்கள்</p>
      </div>

      <div className="ai-chat-messages">
        {messages.length === 0 && (
          <div className="ai-welcome">
            <h3>🙏 வணக்கம்!</h3>
            <p>How can I help you about Kottaivasal Temple?</p>
          </div>
        )}

        {messages.map((item, index) => (
          <div key={index} className={`chat-message ${item.role}`}>
            {item.text}
          </div>
        ))}

        {loading && (
          <div className="chat-message ai">Thinking...</div>
        )}
      </div>

      <form className="ai-chat-input" onSubmit={sendMessage}>
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="கேள்வியை இங்கே உள்ளிடவும்..."
        />

        <button type="submit" disabled={loading}>
          {loading ? "..." : "Send ➤"}
        </button>
      </form>
    </div>
  );
}