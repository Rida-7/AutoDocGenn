import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom"; // ✅ added useNavigate
import axios from "axios";

const BACKEND_URL = "http://localhost:8000";

const HeadingsPage = () => {
  const [headings, setHeadings] = useState([]);
  const [selectedHeadings, setSelectedHeadings] = useState([]);
  const [searchParams] = useSearchParams();
  const [templateType, setTemplateType] = useState("");

  const navigate = useNavigate(); // ✅ initialize navigate

  const boardId = searchParams.get("boardId");
  const templateKey = searchParams.get("templateKey");
  const templateName = searchParams.get("templateName");

  useEffect(() => {
    if (templateKey) fetchHeadings(templateKey);
  }, [templateKey]);

  const fetchHeadings = async (templateKey) => {
  try {
    const res = await axios.get(`${BACKEND_URL}/templates/headings`, {
      params: { template: templateKey },
    });

    if (res.data.status !== "success") {
      setHeadings([]);
      setTemplateType(type);
      return;
    }

    const { type, structure, project_fields, table_columns } = res.data;
      let extracted = [];

      if (type === "section") {
        extracted = structure || [];
      } else if (type === "table") {
        extracted = [...(project_fields || []), ...(table_columns || [])];
      } else if (type === "hierarchical") {
        const traverse = (items) => {
          let result = [];
          items.forEach((sec) => {
            if (sec.section) result.push(sec.section);
            // Include table headers if any
            if (sec.tables) {
              sec.tables.forEach((t) => {
                if (t.headers) result.push(...t.headers);
              });
            }
            if (sec.subsections) {
              sec.subsections.forEach((sub) => {
                if (sub.subsection) result.push(sub.subsection);
                if (sub.tables) {
                  sub.tables.forEach((t) => {
                    if (t.headers) result.push(...t.headers);
                  });
                }
                if (sub.subsubsections) {
                  sub.subsubsections.forEach((s) => {
                    if (s.subsubsection) result.push(s.subsubsection);
                    if (s.tables) {
                      s.tables.forEach((t) => {
                        if (t.headers) result.push(...t.headers);
                      });
                    }
                  });
                }
              });
            }
          });
          return result;
        };
        extracted = traverse(structure || []);
      }

      setHeadings(extracted);
    } catch (err) {
      console.error("❌ Error fetching headings:", err);
      setHeadings([]);
    }
  };


  const handleHeadingToggle = (heading) => {
    setSelectedHeadings((prev) =>
      prev.includes(heading)
        ? prev.filter((h) => h !== heading)
        : [...prev, heading]
    );
  };

  const startWorkflow = async () => {
    if (selectedHeadings.length === 0) {
      alert("Select at least one heading before proceeding!");
      return;
    }

    try {
      const res = await axios.post(`${BACKEND_URL}/workflow/run`, {
        user_id: "user1",
        project_id: boardId,
        template: templateKey,
        pdf_headings: headings,
        selected_headings: selectedHeadings,
        type: templateType,
      });

      if (res.data.status === "success") {
        alert("✅ Workflow completed!");
        navigate(`/generated-doc?boardId=${boardId}&userId=user1&templateName=${encodeURIComponent(templateKey)}`);

      } else {
        alert("❌ Workflow failed. Check backend logs.");
      }
    } catch (err) {
      console.error("Workflow failed:", err);
      alert("❌ Workflow failed. Check console.");
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h2 className="text-3xl font-bold mb-6">
        Headings for {templateName} ({boardId})
      </h2>

      {headings.length === 0 ? (
        <p className="text-gray-600">No headings found for this template.</p>
      ) : (
        <ul className="space-y-2 bg-white rounded shadow p-6">
          {headings.map((h, idx) => (
            <li key={idx}>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={selectedHeadings.includes(h)}
                  onChange={() => handleHeadingToggle(h)}
                />
                <span>{h}</span>
              </label>
            </li>
          ))}
        </ul>
      )}

      <button
        onClick={startWorkflow}
        className="mt-6 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
      >
        Start Workflow
      </button>
    </div>
  );
};

export default HeadingsPage;
