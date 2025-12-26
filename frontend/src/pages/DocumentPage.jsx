import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export default function DocumentsPage() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Hardcoded user_id for demo — replace with logged-in user
  const userId = "user1";

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const res = await fetch(`http://localhost:8000/generated_docs/all?user_id=${userId}`);
        if (!res.ok) throw new Error("Failed to fetch documents");
        const data = await res.json();
        setDocs(data.documents);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDocs();
  }, []);

  if (loading) return <div className="p-10 text-center text-gray-600">Loading documents...</div>;
  if (error) return <div className="p-10 text-center text-red-500">{error}</div>;

  return (
    <div className="min-h-screen bg-gray-50 px-6 py-10">
      <h1 className="text-3xl font-bold text-indigo-700 mb-6">
        Generated Documents
      </h1>

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        {docs.map((doc) => (
          <div
            key={doc.id}
            className="bg-white border border-gray-200 p-5 rounded-xl shadow-sm hover:shadow-md transition cursor-pointer"
          >
            <h2 className="text-lg font-semibold text-gray-800">
              {doc.template_name}
            </h2>
            <p className="text-sm text-gray-500 mb-3">
              Project: {doc.project_id}
            </p>
            <Link
              to={`/documents/${doc.template_name}?projectId=${doc.project_id}&userId=${userId}`}
              className="text-indigo-600 hover:underline text-sm"
            >
              View Document
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
