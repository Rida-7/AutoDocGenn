import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";

const BACKEND_URL = "http://localhost:8000";

const GeneratedDocPage = () => {
  const [searchParams] = useSearchParams();
  const [formattedContent, setFormattedContent] = useState([]);
  const [loading, setLoading] = useState(true);

  const boardId = searchParams.get("boardId");
  const userId = searchParams.get("userId");
  const templateName = searchParams.get("templateName");

  useEffect(() => {
    if (boardId && userId && templateName) fetchGeneratedDoc();
  }, [boardId, userId, templateName]);

  const fetchGeneratedDoc = async () => {
    try {
      const res = await axios.get(`${BACKEND_URL}/workflow/generated`, {
        params: {
          user_id: userId,
          project_id: boardId,
          template_name: templateName,
        },
      });

      if (res.data.status === "success") {
        const cleaned = applyFormatting(res.data.generated_docs);
        setFormattedContent(cleaned);
      } else {
        setFormattedContent([{ text: "❌ No document found.", type: "text" }]);
      }
    } catch (err) {
      console.error("Error fetching doc:", err);
      setFormattedContent([{ text: "⚠️ Error loading document.", type: "text" }]);
    } finally {
      setLoading(false);
    }
  };

  // 💡 Properly clean and group bullet/numbered lists
  const applyFormatting = (text) => {
    return text
      .split(/\n+/)
      .filter((line) => line.trim() !== "" && line.trim() !== "---")
      .map((line, index) => {
        // remove markdown symbols first
        const clean = line.replace(/[*_`#]/g, "").trim();

        if (/^\d+\./.test(line)) {
          return { id: index, text: clean.replace(/^\d+\.\s*/, ""), type: "list-number" };
        } else if (/^[-*]\s+/.test(line)) {
          return { id: index, text: clean.replace(/^[-*]\s+/, ""), type: "list-bullet" };
        } else if (/^#/.test(line)) {
          const level = line.match(/^#+/)[0].length;
          const headingText = clean.replace(/^#+\s*/, "");
          return { id: index, text: headingText, type: `h${level}` };
        } else {
          return { id: index, text: clean, type: "text" };
        }
      });
  };

  if (loading) return <p className="p-6">⏳ Generating document...</p>;

  // 💫 group consecutive list items
  const renderGroupedContent = () => {
    const elements = [];
    let currentList = null;

    formattedContent.forEach((item) => {
      if (item.type === "list-bullet") {
        if (!currentList) currentList = { type: "ul", items: [] };
        currentList.items.push(item);
      } else if (item.type === "list-number") {
        if (!currentList) currentList = { type: "ol", items: [] };
        currentList.items.push(item);
      } else {
        if (currentList) {
          elements.push(currentList);
          currentList = null;
        }
        elements.push(item);
      }
    });
    if (currentList) elements.push(currentList);

    return elements.map((item, i) => {
      if (item.type === "ul") {
        return (
          <ul key={i} className="list-disc ml-6 mb-2">
            {item.items.map((li) => (
              <li key={li.id}>{li.text}</li>
            ))}
          </ul>
        );
      } else if (item.type === "ol") {
        return (
          <ol key={i} className="list-decimal ml-6 mb-2">
            {item.items.map((li) => (
              <li key={li.id}>{li.text}</li>
            ))}
          </ol>
        );
      } else {
        switch (item.type) {
          case "h1":
            return <h1 key={i} className="text-2xl font-bold mt-6 mb-2 border-b pb-1">{item.text}</h1>;
          case "h2":
            return <h2 key={i} className="text-xl font-semibold mt-5 mb-1">{item.text}</h2>;
          case "h3":
            return <h3 key={i} className="text-lg font-semibold mt-4">{item.text}</h3>;
          default:
            return <p key={i} className="text-gray-700 mb-2">{item.text}</p>;
        }
      }
    });
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-6">{templateName || "Generated Document"}</h1>
      <div className="bg-white shadow-md rounded-lg p-6 prose max-w-full">
        {renderGroupedContent()}
      </div>
    </div>
  );
};

export default GeneratedDocPage;
