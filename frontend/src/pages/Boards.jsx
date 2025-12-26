import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaTrello, FaPlay, FaCheckCircle, FaClipboardList } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const BACKEND_URL = "http://localhost:8000";
const USER_ID = "user1"; // change later for dynamic user

export default function Boards() {
  const navigate = useNavigate();
  const [boards, setBoards] = useState([]);
  const [toast, setToast] = useState(false);
  const [runningBoard, setRunningBoard] = useState(null);

  useEffect(() => {
    handleTrelloToken();
  }, []);

  const handleTrelloToken = async () => {
    const hash = window.location.hash;
    if (hash.includes("token=")) {
      const params = new URLSearchParams(hash.replace("#", ""));
      const token = params.get("token");
      if (token) {
        try {
          await axios.post(`${BACKEND_URL}/trello/save_token`, {
            user_id: USER_ID,
            token,
          });
          console.log("✅ Trello token saved");
          window.history.replaceState({}, document.title, "/boards");
        } catch (err) {
          console.error("❌ Failed to save Trello token:", err);
        }
      }
    }
    fetchBoards();
  };

  const fetchBoards = async () => {
    try {
      const res = await axios.get(`${BACKEND_URL}/trello/boards`, {
        params: { user_id: USER_ID },
      });
      if (res.data.status === "success") setBoards(res.data.boards);
      else console.warn(res.data.message);
    } catch (err) {
      console.error("❌ Error fetching boards:", err);
    }
  };

  const runWorkflow = async (boardId) => {
    setRunningBoard(boardId);
    try {
      console.log(`Running workflow for board ${boardId}...`);
      // Simulate workflow
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setToast(true);
      setTimeout(() => setToast(false), 2500);
    } catch (err) {
      console.error("Workflow failed:", err);
    } finally {
      setRunningBoard(null);
    }
  };

  const showTemplate = async (boardId) => {
    // Instead of running workflow here, move user to templates page
    navigate(`/templates/${boardId}`);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(to bottom, #eff6ff, #ffffff)",
        padding: "4rem 1.5rem",
        position: "relative",
      }}
    >
      {/* Header */}
      <div style={{ maxWidth: "800px", margin: "0 auto", textAlign: "center", marginBottom: "3rem" }}>
        <FaTrello style={{ color: "#0079BF", width: "56px", height: "56px", margin: "0 auto 1rem" }} />
        <h1 style={{ fontSize: "2.5rem", fontWeight: "700", color: "#111827", marginBottom: "0.5rem" }}>
          Your Trello Boards
        </h1>
        <p style={{ color: "#4B5563", fontSize: "1.125rem" }}>
          Select a board below to run your automated workflow.
        </p>
      </div>

      {/* Boards Section */}
      {boards.length === 0 ? (
        <p style={{ textAlign: "center", color: "#6B7280", fontSize: "1.125rem" }}>
          No boards found. Please connect Trello first.
        </p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "2rem",
            maxWidth: "1200px",
            margin: "0 auto",
          }}
        >
          {boards.map((board) => (
            <div
              key={board.id}
              style={{
                backgroundColor: "white",
                border: "1px solid #E5E7EB",
                borderRadius: "1rem",
                boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                padding: "2rem",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                transition: "all 0.3s ease",
                cursor: "pointer",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.boxShadow = "0 8px 20px rgba(0,0,0,0.1)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.05)")
              }
            >
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
                  <FaClipboardList style={{ color: "#0079BF", width: "24px", height: "24px" }} />
                  <h2 style={{ fontSize: "1.25rem", fontWeight: "600", color: "#1F2937" }}>
                    {board.name}
                  </h2>
                </div>
                <p style={{ color: "#6B7280", fontSize: "0.95rem", lineHeight: "1.6", marginBottom: "1rem" }}>
                  {board.desc
                    ? board.desc.slice(0, 120)
                    : "No description available for this board."}
                </p>
              </div>

              <button
                onClick={() => showTemplate(board.id)}
                disabled={runningBoard === board.id}
                style={{
                  backgroundColor: runningBoard === board.id ? "#4F46E5" : "#6366F1",
                  color: "white",
                  fontWeight: "500",
                  padding: "0.5rem 1.25rem",
                  borderRadius: "0.75rem",
                  boxShadow: "0 2px 6px rgba(79,70,229,0.4)",
                  border: "none",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.5rem",
                  transition: "background-color 0.2s ease, transform 0.2s ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#4F46E5")}
                onMouseLeave={(e) =>
                  (e.currentTarget.style.backgroundColor =
                    runningBoard === board.id ? "#4F46E5" : "#6366F1")
                }
              >
                {runningBoard === board.id ? (
                  <>
                    <span
                      className="spinner"
                      style={{
                        width: "16px",
                        height: "16px",
                        border: "2px solid rgba(255,255,255,0.3)",
                        borderTop: "2px solid white",
                        borderRadius: "50%",
                        animation: "spin 0.7s linear infinite",
                      }}
                    ></span>
                    Running...
                  </>
                ) : (
                  <>
                    <FaPlay style={{ width: "14px", height: "14px" }} />
                    Show Templates
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ✅ Toast Notification */}
      {toast && (
        <div
          style={{
            position: "fixed",
            bottom: "1.5rem",
            right: "1.5rem",
            backgroundColor: "#22C55E",
            color: "white",
            padding: "0.75rem 1.25rem",
            borderRadius: "0.75rem",
            boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            fontWeight: "500",
            animation: "fadeIn 0.4s ease-out",
          }}
        >
          <FaCheckCircle style={{ width: "20px", height: "20px" }} />
          Done running workflow!
        </div>
      )}

      {/* Inline animation keyframes */}
      <style>
        {`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}
      </style>
    </div>
  );
}
